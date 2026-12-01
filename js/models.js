// בורר המודל (פיצ'ר 30, ARCHITECTURE סעיף 3 ו-DESIGN חלק 2, "בורר מודל").
// לשרית בלבד. במחשב: גלולה בפס העליון, בכל המסכים. בטלפון: פס מתחת לכותרת, במסך הפוסט בלבד.
// הרשימה נטענת מ-netlify/functions/lib/models.mjs, אותו קובץ שהפונקציה מייבאת.
// הבחירה נשמרת ב-user_metadata.ai_model. בלי בחירה שמורה, נבחר המודל הראשון ברשימה.
// מקלדת: Enter, רווח או חץ פותחים, חצים לבחירה, Enter או רווח בוחרים, Esc ו-Tab סוגרים.

import { MODELS, DEFAULT_MODEL, findModel } from "../netlify/functions/lib/models.mjs";
import { getUserMetadata, updateUserMetadata } from "./auth.js";
import { esc, icon, $$ } from "./ui.js";

// ===== המצב =====

let selected = DEFAULT_MODEL;
let busy = false;
let loadedFor = null; // המשתמש שהבחירה שלו כבר נטענה
const listeners = new Set();

// טוען את הבחירה השמורה, פעם אחת לכל כניסה. נקרא לפני ציור המעטפת
export async function loadModelChoice(user) {
  if (user.role !== "user") { loadedFor = null; selected = DEFAULT_MODEL; return; }
  if (loadedFor === user.id) return;
  loadedFor = user.id;
  const saved = getUserMetadata().ai_model;
  if (!saved) { selected = DEFAULT_MODEL; return; }
  if (findModel(saved)) { selected = saved; return; }
  // המודל השמור כבר לא ברשימה: עוברים לברירת המחדל, שומרים אותה, ומודיעים
  selected = DEFAULT_MODEL;
  const label = findModel(DEFAULT_MODEL).label;
  const ok = await save(DEFAULT_MODEL);
  // "ל-" ושם המודל נשארים באותה שורה
  toast(`המודל שבחרת כבר לא ברשימה. עברנו <span class="nowrap">ל-<bdi dir="ltr">${esc(label)}</bdi>.</span>`
    + (ok ? "" : " הבחירה לא נשמרה, והיא בתוקף עד היציאה."));
}

// ביציאה: הבחירה של הסשן נשכחת, ובכניסה הבאה נטענת מחדש
export function forgetModelChoice() {
  loadedFor = null;
  selected = DEFAULT_MODEL;
}

// שמירה ב-user_metadata. מחזיר false אם השמירה נכשלה
async function save(id) {
  try {
    await updateUserMetadata({ ai_model: id });
    return true;
  } catch {
    return false;
  }
}

export function getModel() {
  return findModel(selected) || findModel(DEFAULT_MODEL);
}

// השם להצגה. מזהה שכבר לא ברשימה מוצג כמו שהוא (ARCHITECTURE סעיף 8)
export function modelLabel(id) {
  return findModel(id)?.label || id;
}

export async function setModel(id) {
  if (!findModel(id) || id === selected) return;
  selected = id;
  refresh();
  listeners.forEach((fn) => fn(getModel()));
  // הבחירה נשארת בתוקף עד סוף הסשן גם אם השמירה נכשלה (ARCHITECTURE סעיף 8)
  if (!(await save(id))) toast("הבחירה לא נשמרה, והיא בתוקף עד היציאה.");
}

// מאזין לשינוי בבחירה. מחזיר פונקציה שמבטלת את ההאזנה
export function onModelChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// בזמן שהמודל עובד הבורר מושבת, כדי שלא יהיה ספק עם איזה מודל נכתב הפוסט
export function setModelBusy(on) {
  busy = on;
  if (on) closeList(false);
  refresh();
}

// ===== התצוגה =====

// kind: "pill" לפס העליון במחשב, "bar" לפס בטלפון
export function modelPicker(kind) {
  const m = getModel();
  return `
    <div class="model-picker model-${kind}">
      <button type="button" class="model-btn" aria-haspopup="listbox" aria-expanded="false"
              aria-label="בחירת מודל AI: ${esc(m.label)}" ${busy ? "disabled" : ""}>
        ${icon("sparkle")}
        <span class="model-text">מודל: <bdi class="model-name" dir="ltr">${esc(m.label)}</bdi></span>
        ${icon("chevron", "icon model-chevron")}
      </button>
    </div>`;
}

// מחבר את הכפתורים במסך. נקרא אחרי כל ציור של המעטפת
export function bindModelPickers() {
  $$(".model-btn").forEach((btn) => {
    btn.addEventListener("click", () => (activeList ? closeList(true) : openList(btn)));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openList(btn); }
    });
  });
}

// מעדכן את כל הבוררים במסך בלי לצייר אותו מחדש
function refresh() {
  const m = getModel();
  $$(".model-btn").forEach((btn) => {
    btn.disabled = busy;
    btn.setAttribute("aria-label", `בחירת מודל AI: ${m.label}`);
    const name = btn.querySelector(".model-name");
    if (name) name.textContent = m.label;
  });
}

// ===== הרשימה =====
// יושבת ב-body, מתחת לכפתור, כמו תפריט שלוש הנקודות ברשימת המחזור

let activeList = null;

function openList(btn) {
  closeList(false);
  const list = document.createElement("ul");
  list.className = `model-list${btn.closest(".model-bar") ? " is-bar" : ""}`;
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", "בחירת מודל AI");
  list.innerHTML = MODELS.map((m) => `
    <li role="option" id="model-opt-${esc(m.id)}" data-id="${esc(m.id)}" tabindex="-1"
        aria-selected="${m.id === getModel().id}">
      <bdi dir="ltr">${esc(m.label)}</bdi>
      <span class="model-check">${m.id === getModel().id ? icon("check") : ""}</span>
    </li>`).join("");
  document.body.append(list);
  btn.setAttribute("aria-expanded", "true");

  // המיקום: מתחת לכפתור. בפס של הטלפון, לכל הרוחב. במחשב, מיושר לקצה הימני של הגלולה
  const r = btn.getBoundingClientRect();
  if (list.classList.contains("is-bar")) {
    list.style.top = `${r.bottom}px`;
  } else {
    list.style.top = `${r.bottom + 6}px`;
    list.style.minWidth = `${r.width}px`;
    const right = Math.min(r.right, innerWidth - 8);
    list.style.left = `${Math.max(8, right - list.offsetWidth)}px`;
  }

  const options = $$("[role=option]", list);
  const focusAt = (i) => options[(i + options.length) % options.length].focus();
  focusAt(Math.max(0, options.findIndex((o) => o.dataset.id === getModel().id)));

  const choose = (opt) => {
    setModel(opt.dataset.id);
    closeList(true);
  };
  list.addEventListener("keydown", (e) => {
    const i = options.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); focusAt(i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); focusAt(i - 1); }
    else if (e.key === "Home") { e.preventDefault(); focusAt(0); }
    else if (e.key === "End") { e.preventDefault(); focusAt(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i >= 0) choose(options[i]); }
    else if (e.key === "Escape") { e.preventDefault(); closeList(true); }
    else if (e.key === "Tab") closeList(true);
  });
  list.addEventListener("click", (e) => {
    const opt = e.target.closest("[role=option]");
    if (opt) choose(opt);
  });

  const onOutside = (e) => { if (!list.contains(e.target) && !btn.contains(e.target)) closeList(false); };
  const onMove = (e) => { if (!list.contains(e.target)) closeList(false); };
  document.addEventListener("pointerdown", onOutside, true);
  addEventListener("scroll", onMove, true);
  addEventListener("resize", onMove);
  addEventListener("hashchange", onMove);

  activeList = (refocus) => {
    list.remove();
    btn.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", onOutside, true);
    removeEventListener("scroll", onMove, true);
    removeEventListener("resize", onMove);
    removeEventListener("hashchange", onMove);
    activeList = null;
    if (refocus && btn.isConnected) btn.focus();
  };
}

function closeList(refocus) {
  activeList?.(refocus);
}

// ===== הודעה קצרה =====
// מופיעה בתחתית המסך ונעלמת אחרי כמה שניות. קורא מסך מקריא אותה

// html כבר מוגן
function toast(html) {
  document.querySelector(".model-toast")?.remove();
  const el = document.createElement("div");
  el.className = "model-toast";
  el.setAttribute("role", "status");
  document.body.append(el);
  // הטקסט נכנס אחרי שהאזור כבר במסך, כדי שקורא המסך יקריא אותו
  requestAnimationFrame(() => { el.innerHTML = html; });
  setTimeout(() => el.remove(), 6000);
}
