// מצב "post": בדיקת הבקשה, בניית סכמת ה-JSON ובדיקת התשובה של המודל (ARCHITECTURE סעיף 4).
//
// הרשימה הסגורה של הרשתות והשדות כתובה כאן בקוד, ולא נקראת מ-data/networks.json,
// כדי שלפונקציה לא תהיה תלות בקבצים מחוץ לתיקייה שלה. שינוי ב-networks.json מחייב שינוי גם כאן.

export const MAX_PROMPT_CHARS = 2000;
export const MAX_NOTE_CHARS = 300;

// לכל רשת: הגרסאות המותרות, השדות לפי גרסה, השדות הכלליים והלינקים המותרים
export const CATALOG = {
  facebook:        { versions: ["10", "15"],   version_fields: ["on_screen_text", "voiceover"], fields: ["description"],                                   link_ids: ["landing"] },
  tiktok:          { versions: ["15", "30"],   version_fields: ["on_screen_text", "voiceover"], fields: ["description"],                                   link_ids: [] },
  youtube_shorts:  { versions: ["15", "30"],   version_fields: ["on_screen_text", "voiceover"], fields: ["title", "pinned_comment"],                        link_ids: [] },
  youtube:         { versions: ["60", "long"], version_fields: ["on_screen_text", "voiceover"], fields: ["title", "description", "tags", "thumbnail_description_he"], link_ids: ["landing", "yt_fixed_1", "yt_fixed_2", "yt_fixed_3"] },
  pinterest:       { versions: ["img1", "img2", "img3", "img4"], version_fields: ["on_image_text"], fields: ["title", "description", "tags"],            link_ids: [] },
  threads:         { versions: [],             version_fields: [],                              fields: ["description"],                                   link_ids: [] },
  facebook_groups: { versions: [],             version_fields: [],                              fields: ["description"],                                   link_ids: [] },
};

const isStr = (v) => typeof v === "string";
const subsetOf = (arr, allowed) =>
  Array.isArray(arr) && arr.every((x) => isStr(x) && allowed.includes(x)) && new Set(arr).size === arr.length;

// מחזיר את הבקשה המנוקה, או מחרוזת שמתארת למה היא לא תקינה (ליומן בלבד, לא לדפדפן)
export function validatePostRequest(body) {
  if (!isStr(body.post_number) || !/^\d{4}$/.test(body.post_number)) return "post_number";
  if (!isStr(body.video_name) || !body.video_name.trim() || body.video_name.length > 100) return "video_name";
  if (!isStr(body.prompt) || !body.prompt.trim()) return "prompt_empty";
  if (body.prompt.length > MAX_PROMPT_CHARS) return "prompt_too_long";

  const yt = body.yt_long_seconds ?? null;
  if (yt !== null && !(Number.isInteger(yt) && yt > 0 && yt <= 3600)) return "yt_long_seconds";

  const targets = body.targets;
  if (!Array.isArray(targets) || targets.length === 0 || targets.length > Object.keys(CATALOG).length) return "targets";
  const seen = new Set();
  const clean = [];
  for (const t of targets) {
    if (!t || typeof t !== "object") return "target";
    const spec = CATALOG[t.network];
    if (!spec || seen.has(t.network)) return `network:${t.network}`;
    seen.add(t.network);
    if (!subsetOf(t.versions, spec.versions)) return `versions:${t.network}`;
    if (!subsetOf(t.version_fields, spec.version_fields)) return `version_fields:${t.network}`;
    if (!subsetOf(t.fields, spec.fields)) return `fields:${t.network}`;
    if (!subsetOf(t.link_ids ?? [], spec.link_ids)) return `link_ids:${t.network}`;
    // גרסאות בלי שדות לפי גרסה, או שדות לפי גרסה בלי גרסאות, הם בקשה שאין בה מה לכתוב
    if ((t.versions.length > 0) !== (t.version_fields.length > 0)) return `versions_mismatch:${t.network}`;
    if (t.versions.length === 0 && t.fields.length === 0) return `nothing:${t.network}`;
    if (t.versions.includes("long") && yt === null) return "long_without_seconds";
    clean.push({
      network: t.network,
      versions: [...t.versions],
      version_fields: [...t.version_fields],
      fields: [...t.fields],
      link_ids: [...(t.link_ids ?? [])],
    });
  }
  return {
    post_number: body.post_number,
    video_name: body.video_name.trim(),
    prompt: body.prompt.trim(),
    yt_long_seconds: yt,
    targets: clean,
  };
}

function strictObject(properties) {
  return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
}

const STRING = { type: "string" };

// הסכמה כוללת רק את הרשתות, הגרסאות והשדות של הפוסט, וכל השדות חובה
export function buildPostSchema(targets) {
  const networks = {};
  for (const t of targets) {
    const props = {};
    if (t.versions.length) {
      const versionObj = strictObject(Object.fromEntries(t.version_fields.map((f) => [f, STRING])));
      props.versions = strictObject(Object.fromEntries(t.versions.map((v) => [v, versionObj])));
    }
    for (const f of t.fields) props[f] = STRING;
    networks[t.network] = strictObject(props);
  }
  return strictObject(networks);
}

// מחלק פוסט לחלקים, שכל אחד נכתב בקריאה נפרדת למודל, במקביל (16.12.2026). עד ארבעה חלקים:
// 1. edits    - הטקסט והקריינות של עריכות הווידאו. כל אורך מתבקש פעם אחת, ברשת הראשונה שיש לה אותו,
//               ו-fillSharedEdits מעתיקה אותו אחר כך לשאר הרשתות
// 2. captions - הכותרות, התיאורים וההערות של אותן רשתות
// 3. youtube  - הגרסאות שלו (60 וארוכה) לא מופיעות באף רשת אחרת, ולכן הוא נכתב לבד
// 4. other    - פינטרסט, ת'רדס וקבוצות פייסבוק
// shared: לכל אורך שמשותף לכמה רשתות, הרשתות שהוא עולה אליהן, בשביל הפרומפט
export function splitTargets(targets) {
  const parts = { edits: [], captions: [], youtube: [], other: [] };
  const nets = {};
  for (const t of targets) {
    if (t.network === "youtube") { parts.youtube.push(t); continue; }
    if (!t.version_fields.includes("voiceover")) { parts.other.push(t); continue; }
    const versions = t.versions.filter((v) => (nets[v] ||= []).push(t.network) === 1);
    if (versions.length) parts.edits.push({ ...t, versions, fields: [], link_ids: [] }); // לינקים נכתבים רק בתיאורים
    if (t.fields.length) parts.captions.push({ ...t, versions: [], version_fields: [] });
  }
  const shared = Object.fromEntries(Object.entries(nets).filter(([, list]) => list.length > 1));
  return Object.entries(parts)
    .filter(([, list]) => list.length)
    .map(([name, list]) => ({ targets: list, shared: name === "edits" ? shared : {} }));
}

// מאחד את התשובות של החלקים. אותה רשת יכולה להופיע בשני חלקים, עם שדות שונים
export function mergeParts(results) {
  const merged = {};
  for (const result of results) {
    for (const [network, values] of Object.entries(result)) merged[network] = { ...merged[network], ...values };
  }
  return merged;
}

// משלימה בכל רשת את העריכות המשותפות שהתבקשו רק ברשת הראשונה. אם חסר משהו, matchesSchema ידחה את התשובה
export function fillSharedEdits(result, targets) {
  const first = {};
  for (const t of targets) {
    if (!t.version_fields.includes("voiceover")) continue;
    const net = (result[t.network] ||= {});
    const own = net.versions || {};
    net.versions = {};
    for (const v of t.versions) {
      first[v] ||= own[v];
      if (first[v]) net.versions[v] = { ...first[v] };
    }
  }
  return result;
}

// עריכה אחת לכל אורך (החלטה של יוסי, 2.12.2026): גרסת וידאו שמופיעה בכמה רשתות היא אותה עריכה.
// הפרומפט מבקש מהמודל טקסט זהה, וכאן מוודאים את זה: הערכים מהרשת הראשונה שיש לה את הגרסה
// מועתקים לשאר הרשתות. הנחה: עדיף על פני דחיית התשובה כולה בגלל הבדל קטן בין הרשתות.
export function unifySharedEdits(result, targets) {
  const first = {};
  for (const t of targets) {
    if (!t.version_fields.includes("voiceover")) continue;
    for (const v of t.versions) {
      const values = result[t.network].versions[v];
      if (!first[v]) first[v] = values;
      else for (const f of t.version_fields) if (f in first[v]) values[f] = first[v][f];
    }
  }
  return result;
}

// לא סומכים על הספק: בודקים שהתשובה תואמת בדיוק לסכמה
export function matchesSchema(value, schema) {
  if (schema.type === "string") return isStr(value);
  if (schema.type !== "object") return false;
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  const allowed = Object.keys(schema.properties);
  if (keys.length !== allowed.length || !keys.every((k) => allowed.includes(k))) return false;
  return allowed.every((k) => matchesSchema(value[k], schema.properties[k]));
}
