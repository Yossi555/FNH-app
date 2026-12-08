// הלינקים: הטעינה מ-Supabase, המסך "לינקים", והחלפת [[LINK:id]] בכתובות, בהצגה ובהעתקה
// (ARCHITECTURE סעיף 4, "לינקים"). הסימון נשמר בנתונים כמו שהוא. "landing" הוא דף הנחיתה שנבחר לפוסט.
// MVP שלב 9 (4.12.2026, החלטה של יוסי): הלינקים עברו מ-data/links.json לטבלה links (supabase/links.sql),
// כדי לערוך אותם מתוך האפליקציה, גם בטלפון, בלי קומיט.

import { USE_MOCK } from "./config.js";
import { supabase } from "./supabase.js";
import { esc, icon, openModal, setFlash, renderFlash, showFlash, rerender, $, $$ } from "./ui.js";

const MARKER = /\[\[LINK:([a-z0-9_]+)\]\]/g;
const LOAD_ERROR = "לא הצלחנו לטעון את רשימת הלינקים. רעננו את הדף ונסו שוב.";
const SAVE_ERROR = "השמירה נכשלה. בדקו את החיבור לאינטרנט ונסו שוב.";

function fail(where, error, message = SAVE_ERROR) {
  console.warn(`${where}:`, error.message);
  throw new Error(message);
}

// ===== נתונים =====

// בלי מטמון: כל מסך טוען את הרשימה מחדש, כדי ששינוי של אחד יופיע מיד אצל השני
export async function loadLinks() {
  if (USE_MOCK) {
    const res = await fetch("data/links.json");
    if (!res.ok) throw new Error(LOAD_ERROR);
    return (await res.json()).links.map((l) => ({ active: true, ...l }));
  }
  const { data, error } = await supabase.from("links").select("*").order("created_at").order("id");
  if (error) fail("loadLinks", error, LOAD_ERROR);
  return data;
}

// דפי הנחיתה לבחירה: הפעילים, ובנוסף הדף שכבר נבחר לפוסט, גם אם הוסתר אחר כך
export function variableLinks(links, selected = null) {
  return links.filter((l) => l.kind === "variable" && (l.active || l.id === selected));
}

function cleanUrl(url) {
  return String(url ?? "").trim();
}

// כתובת תקינה: מתחילה ב-https://, בלי רווחים, ועם שם אתר
export function validUrl(url) {
  if (!/^https:\/\/\S+$/.test(url)) return false;
  try { return Boolean(new URL(url).hostname.includes(".")); } catch { return false; }
}

// מזהה לדף נחיתה חדש. הוא לא משתנה אחר כך, גם כשהשם או הכתובת משתנים
function newLinkId() {
  return `lp_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export async function addLanding({ name, url }) {
  if (USE_MOCK) throw new Error("באב הטיפוס אי אפשר לערוך לינקים.");
  const { error } = await supabase
    .from("links").insert({ id: newLinkId(), name: name.trim(), url: cleanUrl(url), kind: "variable" });
  if (error) fail("addLanding", error);
}

// fields: name, url, active
export async function updateLink(id, fields) {
  if (USE_MOCK) throw new Error("באב הטיפוס אי אפשר לערוך לינקים.");
  const { error } = await supabase.from("links").update(fields).eq("id", id);
  if (error) fail("updateLink", error);
}

// ===== החלפת הסימונים =====

function urlFor(id, post, links) {
  const linkId = id === "landing" ? post.landing_page : id;
  return links.find((l) => l.id === linkId)?.url || null;
}

// טקסט להעתקה: כל סימון שיש לו כתובת מוחלף בה. סימון בלי כתובת נשאר כמו שהוא
export function resolveLinks(text, post, links) {
  return String(text ?? "").replace(MARKER, (marker, id) => urlFor(id, post, links) || marker);
}

// HTML להצגה: כמו resolveLinks, וסימון בלי כתובת מודגש (הנחה 5 ב-PRD).
// raw: הסימונים נשארים כמו שהם, רק ההדגשה נוספת (לשדה העריכה של שרית)
export function renderLinks(text, post, links, { raw = false } = {}) {
  const parts = [];
  let last = 0;
  const source = String(text ?? "");
  for (const match of source.matchAll(MARKER)) {
    parts.push(esc(source.slice(last, match.index)));
    const url = urlFor(match[1], post, links);
    if (!url) parts.push(`<mark class="link-missing">${esc(match[0])}</mark>`);
    else parts.push(raw ? esc(match[0]) : `<span class="link-ok">${esc(url)}</span>`);
    last = match.index + match[0].length;
  }
  parts.push(esc(source.slice(last)));
  return parts.join("");
}

export function hasMissingLink(text, post, links) {
  return [...String(text ?? "").matchAll(MARKER)].some((m) => !urlFor(m[1], post, links));
}

// ===== המסך "לינקים" =====
// לשני המשתמשים (הנחה שיוסי אישר ב-4.12.2026): שרית בוחרת את דף הנחיתה לכל פוסט, ולכן גם היא מוסיפה דפים.
// דפי נחיתה: הוספה, עריכה, הסתרה והחזרה. בלי מחיקה, כדי שלפוסט שכבר בחר בדף לא יחסר לינק.
// הלינקים הקבועים של יוטיוב: עריכת שם וכתובת בלבד. תמיד שלושה, כי הפרומפט מבקש בדיוק שלושה.

function linkCard(link) {
  const hidden = link.kind === "variable" && !link.active;
  const toggle = link.kind === "variable"
    ? `<button type="button" class="btn btn-secondary" data-toggle="${esc(link.id)}">${hidden ? "החזרה לרשימה" : "הסתרה"}</button>`
    : "";
  return `
    <li class="card link-card ${hidden ? "is-hidden" : ""}">
      <div class="link-card-body">
        <p class="link-name"><b>${esc(link.name)}</b>${hidden ? ` <span class="badge badge-empty">מוסתר</span>` : ""}</p>
        <a class="link-url" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(link.url)}</a>
      </div>
      <div class="link-actions">
        <button type="button" class="btn btn-secondary" data-edit="${esc(link.id)}" aria-label="עריכה: ${esc(link.name)}">עריכה</button>
        ${toggle}
      </div>
    </li>`;
}

function linkForm(link = {}) {
  return `
    <div class="field" id="name-field">
      <label for="link-name">שם</label>
      <input class="input" id="link-name" name="name" dir="auto" maxlength="60" value="${esc(link.name || "")}"
             aria-describedby="name-err" autocomplete="off">
      <p class="field-error" id="name-err" role="alert"></p>
    </div>
    <div class="field" id="url-field">
      <label for="link-url">כתובת</label>
      <input class="input ltr" id="link-url" name="url" type="url" dir="ltr" inputmode="url"
             placeholder="https://" value="${esc(link.url || "")}" aria-describedby="url-hint url-err" autocomplete="off">
      <p class="small muted-text" id="url-hint">הכתובת המלאה, כמו בשורת הכתובת בדפדפן. היא מתחילה ב-https.</p>
      <p class="field-error" id="url-err" role="alert"></p>
    </div>
    <p class="field-error" id="save-err" role="alert"></p>`;
}

// בדיקת הטופס. מחזירה את הערכים, או null אם יש שגיאה (והשגיאה מוצגת ליד השדה)
function readForm(form) {
  const name = form.elements.name.value.trim();
  const url = cleanUrl(form.elements.url.value);
  const errors = {
    name: name ? "" : "צריך לכתוב שם.",
    url: validUrl(url) ? "" : "צריך כתובת מלאה שמתחילה ב-https, בלי רווחים.",
  };
  for (const key of ["name", "url"]) {
    $(`#${key}-field`, form).classList.toggle("is-error", Boolean(errors[key]));
    if (errors[key]) form.elements[key].setAttribute("aria-invalid", "true");
    else form.elements[key].removeAttribute("aria-invalid");
    $(`#${key}-err`, form).textContent = errors[key];
  }
  const firstBad = ["name", "url"].find((k) => errors[k]);
  if (firstBad) {
    form.elements[firstBad].focus();
    return null;
  }
  return { name, url };
}

function openLinkModal({ title, link, save, done }) {
  openModal({
    title,
    primary: "שמירה",
    body: linkForm(link),
    async onSubmit(form) {
      const values = readForm(form);
      if (!values) return false;
      const submit = $('[type="submit"]', form);
      submit.disabled = true;
      try {
        await save(values);
      } catch (error) {
        submit.disabled = false;
        $("#save-err", form).textContent = error.message;
        return false;
      }
      setFlash([{ kind: "ok", html: esc(done) }]);
      rerender();
    },
  });
}

export async function linksScreen() {
  let links = [];
  let loadError = "";
  try {
    links = await loadLinks();
  } catch (err) {
    loadError = err.message;
  }
  const landings = links.filter((l) => l.kind === "variable")
    .sort((a, b) => Number(b.active) - Number(a.active));
  const fixed = links.filter((l) => l.kind === "fixed");
  const placeholders = links.filter((l) => /^https:\/\/(www\.)?example\.com\b/.test(l.url) && (l.active || l.kind === "fixed"));

  const body = loadError
    ? `<div class="titlebar"><h1 class="page-title" tabindex="-1">לינקים</h1></div>
       <div class="banner banner-err" role="alert">${icon("alert")}<div>${esc(loadError)}</div></div>`
    : `
    <div class="titlebar">
      <h1 class="page-title" tabindex="-1">לינקים</h1>
      <button class="btn btn-primary" id="new-landing">+ דף נחיתה חדש</button>
    </div>
    <div class="flash-area">${renderFlash()}</div>
    ${placeholders.length ? `
      <div class="banner banner-info" role="status">${icon("alert")}
        <div>עוד ${placeholders.length === 1 ? "לינק אחד מפנה" : `${placeholders.length} לינקים מפנים`} לכתובת לדוגמה (example.com). צריך להחליף בכתובת האמיתית.</div>
      </div>` : ""}

    <section class="links-section" aria-labelledby="landing-title">
      <h2 class="h4" id="landing-title">דפי נחיתה</h2>
      <p class="small muted-text links-note">
        שרית בוחרת דף נחיתה לכל פוסט. שינוי כתובת של דף קיים משנה אותה בכל הפוסטים שעוד לא הועתקו,
        ולכן למבצע או לחג עדיף להוסיף דף נחיתה חדש.
      </p>
      ${landings.length
        ? `<ul class="plain-list links-list">${landings.map(linkCard).join("")}</ul>`
        : `<p class="empty-state">עוד אין דפי נחיתה. אפשר להוסיף את הראשון בכפתור "דף נחיתה חדש".</p>`}
    </section>

    <section class="links-section" aria-labelledby="fixed-title">
      <h2 class="h4" id="fixed-title">לינקים קבועים ביוטיוב</h2>
      <p class="small muted-text links-note">מופיעים בסוף כל תיאור ביוטיוב, תמיד שלושה.</p>
      <ul class="plain-list links-list">${fixed.map(linkCard).join("")}</ul>
    </section>`;

  function onMount() {
    if (loadError) return;
    const byId = (id) => links.find((l) => l.id === id);

    $("#new-landing").addEventListener("click", () =>
      openLinkModal({
        title: "דף נחיתה חדש",
        save: (values) => addLanding(values),
        done: "דף הנחיתה נוסף.",
      }),
    );

    $$("[data-edit]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const link = byId(btn.dataset.edit);
        openLinkModal({
          title: link.kind === "fixed" ? "עריכת לינק קבוע" : "עריכת דף נחיתה",
          link,
          save: (values) => updateLink(link.id, values),
          done: "השינוי נשמר.",
        });
      }),
    );

    $$("[data-toggle]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const link = byId(btn.dataset.toggle);
        btn.disabled = true;
        try {
          await updateLink(link.id, { active: !link.active });
        } catch (error) {
          btn.disabled = false;
          showFlash([{ kind: "err", html: esc(error.message) }]);
          return;
        }
        setFlash([{ kind: "ok", html: esc(link.active
          ? `"${link.name}" הוסתר. פוסטים שכבר בחרו בו ממשיכים להציג אותו.`
          : `"${link.name}" חזר לרשימת הבחירה.`) }]);
        rerender();
      }),
    );
  }

  return { title: "לינקים", back: "#/dashboard", body, onMount };
}
