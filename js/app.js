// נקודת הכניסה: בדיקת סשן, ניתוב בין המסכים לפי הכתובת (#/...), והמעטפת.
// הכתובות:
//   #/login          כניסה
//   #/dashboard      לוח בקרה
//   #/tasks          המשימות שלי
//   #/cycle/003      משימה בודדת: רשימת המחזור
//   #/post/0059      משימה בודדת: פוסט
//   #/links          לינקים: דפי נחיתה ולינקים קבועים (MVP שלב 9)
// כתובת לא מוכרת מחזירה ל-#/tasks (מסך הבית מ-Milestone 6)

import { USE_MOCK } from "./config.js";
import { loadDb, resetDb } from "./mock/store.js";
import { initAuth, onSignedOut, login, logout, getUser } from "./auth.js";
import { esc, icon, avatar, setListOrigin, $, $$ } from "./ui.js";
import { dashboardScreen } from "./dashboard.js";
import { tasksScreen } from "./tasks.js";
import { cycleScreen } from "./posts.js";
import { postScreen } from "./texts.js";
import { linksScreen } from "./links.js";
import { modelPicker, bindModelPickers, loadModelChoice, forgetModelChoice } from "./models.js";

const app = document.getElementById("app");
const HOME = "#/tasks";

// ===== ניתוב =====

function parseRoute() {
  const [, name = "", param = ""] = location.hash.split("/");
  return { name, param: decodeURIComponent(param) };
}

export function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

async function route() {
  const user = getUser();
  const { name, param } = parseRoute();

  if (!user) {
    if (name !== "login") return go("#/login");
    return renderLogin();
  }
  // מסך הבית הוא "המשימות שלי" (Milestone 6, פיצ'ר 24, החלטה של יוסי 3.12.2026). לוח הבקרה נשאר בתפריט
  if (name === "login" || name === "") return go(HOME);

  const screen = SCREENS[name];
  // כתובת לא מוכרת, מחזור שאינו בן שלוש ספרות או פוסט שאינו בן ארבע ספרות, חוזרים למסך הבית
  if (!screen || (name === "cycle" && !/^\d{3}$/.test(param)) || (name === "post" && !/^\d{4}$/.test(param))) {
    return go(HOME);
  }
  // רשימת המחזור זוכרת מאיזה מסך הגיעו, בשביל חץ החזרה
  const isList = name === "dashboard" || name === "tasks";
  if (isList) setListOrigin(`#/${name}`);
  await loadModelChoice(user);
  const view = await screen(param, user);
  // תמונת הרקע: רק בלוח הבקרה וב"המשימות שלי". לא ברשימת המחזור ולא במסך הפוסט
  setBackground(isList ? "page" : null);
  renderShell(user, view);
}

function setBackground(kind) {
  if (kind) document.body.dataset.bg = kind;
  else delete document.body.dataset.bg;
}

// ===== מסך 1: כניסה =====

function renderLogin() {
  document.title = "כניסה · FNH Pipeline";
  setBackground("login");
  app.innerHTML = `
    <main class="login">
      <img class="login-logo" src="assets/logo.png" alt="Fun N' Handy - Do what you love">
      <form class="login-card" id="login-form" novalidate>
        <h1 class="login-title">ברוכים הבאים</h1>
        <fieldset class="choices">
          <legend class="sr-only">מי נכנס?</legend>
          ${["yossi:יוסי", "sarit:שרית"].map((pair) => {
            const [id, name] = pair.split(":");
            return `
              <label class="choice">
                <input type="radio" name="user" value="${id}">
                <span>${name}</span>
                ${icon("user")}
              </label>`;
          }).join("")}
        </fieldset>
        <div class="field" id="pw-field" hidden>
          <label for="pw" class="sr-only">סיסמה</label>
          <div class="input-wrap">
            ${icon("lock")}
            <input class="input" id="pw" type="password" placeholder="סיסמה" dir="ltr" autocomplete="current-password" aria-describedby="pw-err">
            <span class="err-icon" hidden>${icon("alert")}</span>
            <button type="button" class="pw-toggle" id="pw-toggle" aria-label="הצגת הסיסמה" aria-pressed="false" aria-controls="pw">${icon("eye")}</button>
          </div>
          <p class="field-error" id="pw-err" role="alert"></p>
        </div>
        <button class="btn btn-primary btn-block" type="submit" id="login-btn" disabled>המשך</button>
      </form>
    </main>`;

  const form = $("#login-form");
  const pwField = $("#pw-field");
  const pw = $("#pw");
  const err = $("#pw-err");
  const btn = $("#login-btn");

  function showError(message) {
    pwField.classList.toggle("is-error", !!message);
    $(".err-icon", pwField).hidden = !message;
    pw.setAttribute("aria-invalid", message ? "true" : "false");
    err.textContent = message || "";
  }

  $$('input[name="user"]', form).forEach((radio) =>
    radio.addEventListener("change", () => {
      pwField.hidden = false;
      btn.disabled = false;
      showError("");
      pw.focus();
    }),
  );
  pw.addEventListener("input", () => showError(""));

  // העין: מחליפה בין נקודות לטקסט רגיל. המיקוד נשאר על הכפתור
  const toggle = $("#pw-toggle");
  toggle.addEventListener("click", () => {
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(show));
    toggle.innerHTML = icon(show ? "eye-off" : "eye");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userId = form.elements.user.value;
    if (!userId) return;
    btn.disabled = true;
    try {
      await login(userId, pw.value);
      go(HOME);
    } catch (error) {
      showError(error.message);
      btn.disabled = false;
      pw.focus();
    }
  });
}

// ===== המעטפת: תפריט צד, פס עליון, וכותרת בטלפון =====

// הפריטים בתפריט הצד ובתפריט ההמבורגר. הפריט הפעיל מסומן ב-aria-current
const NAV = [["dashboard", "home", "לוח בקרה"], ["tasks", "checkbox", "המשימות שלי"], ["links", "link", "לינקים"]];

function navLinks() {
  const current = parseRoute().name;
  return NAV.map(([name, ic, label]) =>
    `<a href="#/${name}" ${current === name ? 'aria-current="page"' : ""}>${icon(ic)} ${label}</a>`).join("");
}

function renderShell(user, { title, back, body, onMount, modelBar }) {
  document.title = `${title} · FNH Pipeline`;
  // בורר המודל: לשרית בלבד. ליוסי הוא לא מוצג (ARCHITECTURE סעיף 3)
  const pickModel = user.role === "user";
  const backBtn = (cls) =>
    back ? `<a class="${cls}" href="${back}" aria-label="חזרה">${icon("back")}</a>` : `<span class="${cls} is-empty"></span>`;

  app.innerHTML = `
    <a class="skip-link" href="#main">דילוג לתוכן</a>
    <div class="app">
      <aside class="sidebar" aria-label="תפריט ראשי">
        <a class="brand" href="#/dashboard"><img src="assets/logo.png" alt="Fun N' Handy - לוח בקרה"></a>
        <nav class="nav">${navLinks()}</nav>
        ${USE_MOCK ? `
        <div class="proto-box">
          <p class="small">כלים לאב הטיפוס</p>
          <button class="link-btn small" data-action="reset">איפוס נתונים</button>
        </div>` : ""}
      </aside>

      <div class="main">
        <header class="topbar">
          ${backBtn("back-btn")}
          <div class="who">
            ${pickModel ? modelPicker("pill") : ""}
            ${avatar(user.role, 32)}
            <span class="who-name">${esc(user.name)}</span>
            <button class="link-btn small" data-action="logout">יציאה</button>
          </div>
        </header>

        <header class="mobile-head">
          ${backBtn("back-btn")}
          <span class="mobile-title" aria-hidden="true">${esc(title)}</span>
          <div class="menu-wrap">
            <button class="icon-btn menu-btn" aria-expanded="false" aria-controls="mobile-menu" aria-label="תפריט">${icon("menu")}</button>
            <div class="menu" id="mobile-menu" hidden>
              <p class="menu-user">${esc(user.name)}</p>
              ${navLinks()}
              <button data-action="logout">${icon("logout")} יציאה</button>
              ${USE_MOCK ? `
              <hr>
              <button class="small" data-action="reset">איפוס נתונים (אב טיפוס)</button>` : ""}
            </div>
          </div>
        </header>

        ${pickModel && modelBar ? modelPicker("bar") : ""}

        <main class="content" id="main" tabindex="-1">${body}</main>
      </div>
    </div>`;

  bindShell();
  bindModelPickers();
  onMount?.();
  // מסך חדש מתחיל מלמעלה
  window.scrollTo(0, 0);
  // המיקוד עובר לכותרת המסך, כדי שקורא מסך יודיע על המעבר.
  // מסך יכול לסמן רכיב אחר עם data-autofocus, למשל פס שגיאה של המודל. אליו גוללים, כדי שגם רואים אותו
  const autofocus = $("[data-autofocus]");
  if (autofocus) autofocus.focus();
  else $(".page-title")?.focus({ preventScroll: true });
}

function bindShell() {
  $$('[data-action="logout"]').forEach((b) =>
    b.addEventListener("click", async () => {
      await logout();
      forgetModelChoice();
      go("#/login");
    }),
  );
  $$('[data-action="reset"]').forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirm("לאפס את כל השינויים ולחזור לנתוני הדוגמה?")) return;
      await resetDb();
      route();
    }),
  );

  const menuBtn = $(".menu-btn");
  const menu = $("#mobile-menu");
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => {
    setMenu(menu.hidden);
    if (!menu.hidden) $("a, button", menu).focus();
  });
  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { setMenu(false); menuBtn.focus(); }
  });
}

// לחיצה מחוץ לתפריט ההמבורגר סוגרת אותו
document.addEventListener("click", (e) => {
  const menu = $("#mobile-menu");
  if (menu && !menu.hidden && !e.target.closest(".menu-wrap")) {
    menu.hidden = true;
    $(".menu-btn").setAttribute("aria-expanded", "false");
  }
});

// ===== המסכים =====
// לוח הבקרה ב-dashboard.js, "המשימות שלי" ב-tasks.js, רשימת המחזור ב-posts.js, והפוסט ב-texts.js.

const SCREENS = {
  dashboard: (param, user) => dashboardScreen(user),

  // מ-Milestone 3 "המשימות שלי" ורשימת המחזור עובדים מול Supabase, לשני המשתמשים
  tasks: (param, user) => tasksScreen(user),

  cycle: (param, user) => cycleScreen(param, user),

  // מסך הפוסט: ליוסי מ-Milestone 3, ולשרית, עם ה-AI, מ-Milestone 4
  post: (param, user) => postScreen(param, user),

  // דפי הנחיתה והלינקים הקבועים, לשני המשתמשים (MVP שלב 9, 4.12.2026)
  links: () => linksScreen(),
};

// מסך זמני, עד שהמסך עובר ל-Supabase (Milestones 3 ו-4. החלטה של יוסי ב-Milestone 2)
function comingSoon(title) {
  const body = `
    <div class="titlebar">
      <h1 class="page-title" tabindex="-1">${esc(title)}</h1>
    </div>
    <p class="empty-state">המסך הזה עוד בבנייה, והוא יגיע בקרוב. בינתיים אפשר לראות את כל המחזורים <a href="#/dashboard">בלוח הבקרה</a>.</p>`;
  return { title, back: "#/dashboard", body };
}

// ===== הפעלה =====

window.addEventListener("hashchange", route);

// סשן שנגמר מבחוץ, למשל token שלא התחדש, מחזיר למסך הכניסה
onSignedOut(() => {
  forgetModelChoice();
  go("#/login");
});

// הנתונים המדומים נטענים רק באב הטיפוס
Promise.all([USE_MOCK ? loadDb() : null, initAuth()])
  .then(route)
  .catch((err) => {
    app.innerHTML = `<div class="content"><div class="banner banner-err" role="alert">${esc(err.message)}</div></div>`;
  });
