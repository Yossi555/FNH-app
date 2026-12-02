// יצירת שורות ב-texts אחרי "סיימתי" של יוסי (ARCHITECTURE סעיף 5, אוטומציה 1).
// משתמש ב-shared/relevance.js. הכתיבה ב-upsert על (post_number, network) עם ignoreDuplicates,
// ולכן שורה קיימת לא משתנה, ולחיצה חוזרת על "סיימתי" לא יוצרת כפילויות.

import { USE_MOCK } from "./config.js";
import { supabase } from "./supabase.js";
import { getDb, saveDb } from "./mock/store.js";
import { relevantNetworks } from "../shared/relevance.js";

const SAVE_ERROR = "יצירת שורות המלל נכשלה. בדקו את החיבור לאינטרנט ולחצו שוב על \"סיימתי\".";

let networksCache = null;

export async function loadNetworks() {
  if (!networksCache) {
    const res = await fetch("data/networks.json");
    if (!res.ok) throw new Error("לא הצלחתי לקרוא את רשימת הרשתות");
    networksCache = (await res.json()).networks;
  }
  return networksCache;
}

// למשל 0059_Jar-Pome_FB
export function outputId(post, network) {
  return `${post.post_number}_${post.video_name}_${network.code}`;
}

// השורה החדשה: רק המפתח, המזהה והגרסאות. כל שאר השדות מקבלים את ברירת המחדל של הטבלה
function newRow(post, network, versions) {
  return {
    post_number: post.post_number,
    network: network.id,
    output_id: outputId(post, network),
    versions: Object.fromEntries(versions.map((v) => [v, {}])),
  };
}

// posts: הפוסטים של המחזור, אחרי "סיימתי".
// מחזיר { created: מספר השורות החדשות, noRows: פוסטים שאין להם אף שורה ואין מה ליצור להם }
export async function createRows(posts) {
  const networks = await loadNetworks();
  if (USE_MOCK) return createRowsMock(posts, networks);

  const numbers = posts.map((p) => p.post_number);
  const { data: existing, error: readError } = await supabase
    .from("texts").select("post_number").in("post_number", numbers);
  if (readError) {
    console.warn("createRows:", readError.message);
    throw new Error(SAVE_ERROR);
  }
  const hasRows = new Set(existing.map((r) => r.post_number));

  const rows = [];
  const noRows = [];
  for (const post of posts) {
    const relevant = relevantNetworks(post, networks);
    // הנחה 3 ב-PRD: פוסט בלי אורכים ובלי "תמונות מוכנות", ושאין לו שורות מלחיצה קודמת
    if (!relevant.length && !hasRows.has(post.post_number)) noRows.push(post);
    for (const { network, versions } of relevant) rows.push(newRow(post, network, versions));
  }
  if (!rows.length) return { created: 0, noRows };

  // עם ignoreDuplicates, התשובה כוללת רק את השורות שנוספו באמת
  const { data, error } = await supabase
    .from("texts")
    .upsert(rows, { onConflict: "post_number,network", ignoreDuplicates: true })
    .select("id");
  if (error) {
    console.warn("createRows:", error.message);
    throw new Error(SAVE_ERROR);
  }
  return { created: data.length, noRows };
}

function createRowsMock(posts, networks) {
  const db = getDb();
  const now = new Date().toISOString();
  let created = 0;
  const noRows = [];

  for (const post of posts) {
    const relevant = relevantNetworks(post, networks);
    if (!relevant.length) {
      if (!db.texts.some((t) => t.post_number === post.post_number)) noRows.push(post);
      continue;
    }
    for (const { network, versions } of relevant) {
      const exists = db.texts.some((t) => t.post_number === post.post_number && t.network === network.id);
      if (exists) continue;
      db.texts.push({
        id: crypto.randomUUID(),
        ...newRow(post, network, versions),
        title: "", description: "", tags: "", pinned_comment: "", thumbnail_description_he: "",
        yossi_note: "", version_removed: false,
        retry_count: 0, manual_edit_count: 0,
        publish_at: null, published: false, final_file_url: null,
        updated_at: now,
      });
      created++;
    }
  }
  saveDb();
  return { created, noRows };
}

// אחרי שינוי של שם הווידאו: output_id נבנה מחדש לכל השורות של הפוסט
export async function renameRows(post) {
  const networks = await loadNetworks();
  if (USE_MOCK) {
    for (const row of getDb().texts.filter((t) => t.post_number === post.post_number)) {
      row.output_id = outputId(post, networks.find((n) => n.id === row.network));
      row.updated_at = new Date().toISOString();
    }
    return saveDb();
  }

  const { data: rows, error } = await supabase.from("texts").select("id, network").eq("post_number", post.post_number);
  if (error) {
    console.warn("renameRows:", error.message);
    throw new Error("השם נשמר, אבל המזהים של שורות המלל לא עודכנו. שמרו שוב.");
  }
  // העדכונים של השורות רצים במקביל, כדי שהשמירה לא תתעכב
  const now = new Date().toISOString();
  const results = await Promise.all(rows.map((row) => {
    const network = networks.find((n) => n.id === row.network);
    return supabase.from("texts").update({ output_id: outputId(post, network), updated_at: now }).eq("id", row.id);
  }));
  const failed = results.find((r) => r.error);
  if (failed) {
    console.warn("renameRows:", failed.error.message);
    throw new Error("השם נשמר, אבל המזהים של שורות המלל לא עודכנו. שמרו שוב.");
  }
}
