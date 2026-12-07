// המחזורים שהושלמו, בתחתית לוח הבקרה: קרוסלה לבחירת מחזור וחיפוש פוסט (החלטה של יוסי, 7.12.2026).
// הכרטיס במרכז פותח את רשימת המחזור. כרטיס בצד מתגלגל למרכז. המחזור החדש ביותר ראשון, והישנים משמאלו.
// הכרטיסים זזים רק בפעולה של המשתמש: גרירה, לחיצה או חצי המקלדת.

import { esc, icon, $, $$ } from "./ui.js";

const MOVE_MS = 420;
// מתחת ל-5 מחזורים הגלגל לא מעגלי ונעצר בקצוות, כי אין מספיק כרטיסים לשני הצדדים
const LOOP_FROM = 5;

// המחזור שהיה במרכז, כדי שחזרה מרשימת המחזור לא תתחיל מההתחלה
let lastCycle = null;

const mod = (x, m) => ((x % m) + m) % m;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

// ערך בין נקודות [מרחק מהמרכז, ערך]
function between(k, points) {
  for (let i = 1; i < points.length; i++) {
    const [a, x] = points[i - 1];
    const [b, y] = points[i];
    if (k <= b) return x + ((y - x) * (k - a)) / (b - a);
  }
  return points.at(-1)[1];
}

// ===== HTML =====

function cardHtml(cycle, posts) {
  const numbers = posts.filter((p) => p.cycle === cycle).map((p) => p.post_number).sort();
  const range = numbers.length > 1 ? `${numbers[0]}-${numbers.at(-1)}` : numbers[0];
  return `
    <a class="wheel-card" href="#/cycle/${esc(cycle)}" draggable="false" data-cycle="${esc(cycle)}">
      <span class="wheel-ok" aria-hidden="true">✓</span>
      <span class="wheel-num"><span class="sr-only">מחזור </span><span dir="ltr">${esc(cycle)}</span></span>
      <span class="wheel-range"><span class="sr-only">פוסטים </span><span dir="ltr">${esc(range)}</span></span>
    </a>`;
}

// cycles: מספרי המחזורים שהושלמו, מהחדש לישן. posts: הפוסטים שלהם
export function doneCyclesHtml(cycles, posts) {
  if (!cycles.length) return "";
  const arrows = cycles.length > 1;
  return `
    <section class="done-area" aria-labelledby="done-title">
      <div class="done-row">
        <div class="done-side">
          <h2 id="done-title">מחזורים שהושלמו (${cycles.length})</h2>
          <div class="search-wrap">
            <input class="input" id="done-search" type="search" dir="auto" autocomplete="off"
              aria-label="חיפוש פוסט לפי שם או מספר, במחזורים שהושלמו" placeholder="חיפוש פוסט לפי שם או מספר">
            <button type="button" class="search-clear" id="search-clear" aria-label="ניקוי החיפוש" hidden>${icon("close")}</button>
          </div>
        </div>
        <div class="wheel" role="group" aria-label="בחירת מחזור שהושלם">
          ${arrows ? `<button class="wheel-btn" data-step="-1" aria-label="למחזור חדש יותר">${icon("back")}</button>` : ""}
          <div class="wheel-stage" id="wheel-stage">${cycles.map((c) => cardHtml(c, posts)).join("")}</div>
          ${arrows ? `<button class="wheel-btn" data-step="1" aria-label="למחזור ישן יותר">${icon("forward")}</button>` : ""}
        </div>
      </div>
      <span class="sr-only" role="status" id="wheel-status"></span>
      <div id="done-hits"></div>
      <span class="sr-only" role="status" id="hits-status"></span>
    </section>`;
}

function hitsHtml(hits) {
  if (!hits.length) return `<div class="card done-hits"><p>לא נמצא פוסט כזה. אפשר לנסות שם או מספר אחר.</p></div>`;
  return `
    <div class="card done-hits">
      <p class="hits-title">תוצאות חיפוש (${hits.length})</p>
      <ul>${hits.map((p) => `
        <li><a href="#/post/${esc(p.post_number)}">
          <span class="hit-num" dir="ltr">${esc(p.post_number)}</span>
          <span class="hit-name" dir="auto">${esc(p.video_name)}</span>
          <span class="hit-cycle">מחזור <span dir="ltr">${esc(p.cycle)}</span></span>
        </a></li>`).join("")}
      </ul>
    </div>`;
}

// ===== חיבור =====

export function mountDoneCycles(posts) {
  if (!$("#wheel-stage")) return;
  mountSearch(posts);
  mountWheel($("#wheel-stage"));
}

function mountSearch(posts) {
  const input = $("#done-search");
  const clearBtn = $("#search-clear");
  function search() {
    const q = input.value.trim().toLowerCase();
    clearBtn.hidden = !input.value;
    const hits = posts.filter((p) => (p.video_name || "").toLowerCase().includes(q) || p.post_number.includes(q));
    $("#done-hits").innerHTML = q ? hitsHtml(hits) : "";
    $("#hits-status").textContent = !q ? "" : hits.length ? `נמצאו ${hits.length} פוסטים` : "לא נמצא פוסט כזה";
  }
  // המיקוד חוזר לשדה, כדי שהמקלדת בטלפון תישאר פתוחה לחיפוש הבא
  function clear() {
    input.value = "";
    search();
    input.focus();
  }
  input.addEventListener("input", search);
  clearBtn.addEventListener("click", clear);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !input.value) return;
    e.preventDefault();
    clear();
  });
}

function mountWheel(stage) {
  const cards = $$(".wheel-card", stage);
  const len = cards.length;
  const loop = len >= LOOP_FROM;
  // pos הוא המקום בגלגל, עם שבר בזמן תנועה. target הוא הכרטיס שאליו מגיעים
  let pos = Math.max(0, cards.findIndex((el) => el.dataset.cycle === lastCycle));
  let target = pos;
  let frame = 0;
  let drag = null;
  let moved = false;

  const limit = (x) => (loop ? x : clamp(x, 0, len - 1));
  // המרחק מהמקום from, בדרך הקצרה. חיובי = ישן יותר = משמאל
  const distance = (i, from) => (loop ? mod(i - from + len / 2, len) - len / 2 : i - from);
  const current = () => cards[mod(target, len)];

  function paint() {
    const width = cards[0].offsetWidth;
    if (!width) return;
    // במסך צר הכרטיס החיצוני מתקרב למרכז, כדי שלא ייחתך בקצה
    const far = Math.min(1.36, stage.clientWidth / 2 / width - 0.27);
    const near = Math.min(0.76, far - 0.26);
    cards.forEach((el, i) => {
      const d = distance(i, pos);
      const k = Math.abs(d);
      const x = -Math.sign(d) * between(k, [[0, 0], [1, near], [2, far], [2.5, far + 0.09]]) * width;
      el.style.transform = `translateX(${x}px) scale(${between(k, [[0, 1], [1, 0.8], [2, 0.52], [2.5, 0]])})`;
      el.style.zIndex = 9 - Math.round(Math.min(k, 4) * 2);
      el.style.setProperty("--dim", between(k, [[0, 0], [1, 0.14], [2, 0.26]]));
      el.style.visibility = k < 2.5 ? "visible" : "hidden";
    });
  }

  // רק הכרטיס במרכז נגיש במקלדת ולקורא מסך. לשאר מגיעים עם החצים
  function mark() {
    cards.forEach((el) => {
      const on = el === current();
      el.tabIndex = on ? 0 : -1;
      el.setAttribute("aria-hidden", String(!on));
    });
    $$(".wheel-btn", stage.parentElement).forEach((b) =>
      b.setAttribute("aria-disabled", String(limit(target + Number(b.dataset.step)) === target)));
    lastCycle = current().dataset.cycle;
  }

  function moveTo(to) {
    const before = current();
    target = limit(Math.round(to));
    mark();
    if (current() !== before) {
      $("#wheel-status").textContent = `מחזור ${lastCycle}`;
      if (document.activeElement === before) current().focus({ preventScroll: true });
    }
    cancelAnimationFrame(frame);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pos = target;
      return paint();
    }
    const from = pos;
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / MOVE_MS, 0, 1);
      pos = from + (target - from) * (1 - (1 - t) ** 3);
      paint();
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  stage.addEventListener("pointerdown", (e) => {
    if (e.button || !e.isPrimary) return;
    cancelAnimationFrame(frame);
    drag = { x: e.clientX, pos };
    moved = false;
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x;
    if (!moved) {
      if (Math.abs(dx) < 6) return;
      moved = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-drag");
    }
    pos = limit(drag.pos + dx / (cards[0].offsetWidth * 0.76));
    paint();
  });
  const endDrag = () => {
    if (!drag) return;
    drag = null;
    stage.classList.remove("is-drag");
    if (moved) moveTo(pos);
    else if (pos !== target) moveTo(target);
    // הלחיצה שהדפדפן שולח מיד אחרי גרירה לא פותחת מחזור
    setTimeout(() => { moved = false; });
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("pointerleave", () => { if (!moved) endDrag(); });

  stage.addEventListener("click", (e) => {
    const card = e.target.closest(".wheel-card");
    if (moved) return e.preventDefault();
    // הכרטיס במרכז הוא קישור רגיל לרשימת המחזור
    if (!card || card === current()) return;
    e.preventDefault();
    moveTo(target + Math.round(distance(cards.indexOf(card), target)));
  });
  stage.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    moveTo(target + step);
  });
  $$(".wheel-btn", stage.parentElement).forEach((b) =>
    b.addEventListener("click", () => moveTo(target + Number(b.dataset.step))));

  mark();
  paint();
  new ResizeObserver(paint).observe(stage);
}
