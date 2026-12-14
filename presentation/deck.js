// מצגת FNH Pipeline - ניווט, שלבים בתוך שקופית והתאמה לגודל החלון
(function () {
  const stage = document.querySelector('.stage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const counter = document.querySelector('.counter');
  const live = document.getElementById('live');
  const thread = document.querySelector('.thread');
  const fill = thread.querySelector('.fill');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionBtn = document.getElementById('btn-motion');
  let reduce = motionQuery.matches;
  let cur = 0;
  // המחשה בלבד, לא הודעות אמיתיות. 'י' יוסי, 'ש' שרית
  const CHAT = [
    ['י', 'הגרסאות של המחזור מוכנות'],
    ['ש', 'מעולה, מתחילה לכתוב'],
    ['ש', 'איזה אורכים יש לפוסט 0043?'],
    ['י', 'רק 15 ו-30'],
    ['י', 'רגע, גם 60'],
    ['ש', 'לאיזה דף נחיתה לקשר?'],
    ['י', 'לסדנת הנרות'],
    ['ש', 'שלחתי את הטיקטוק של 0041'],
    ['י', 'חסר תיאור ליוטיוב'],
    ['ש', 'מחר בבוקר'],
    ['י', 'יש כבר משהו ל-0045?'],
    ['ש', 'עוד יומיים...'],
    ['י', 'איפה הלינק של היוטיוב?'],
    ['ש', 'שלחתי למעלה'],
    ['י', 'לא מוצא'],
    ['ש', 'שולחת שוב'],
    ['י', 'תודה! ומה עם פינטרסט?']
  ];
  const timers = [];

  // התאמת הבמה (1600 על 900) לגודל החלון
  function fit() {
    const s = Math.min(window.innerWidth / 1600, window.innerHeight / 900) * 0.98;
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  // קשרים על החוט, אחד לכל שקופית
  const knots = slides.map(function (sl, i) {
    const b = document.createElement('button');
    b.className = 'knot';
    b.type = 'button';
    b.style.insetInlineStart = (slides.length === 1 ? 0 : (i / (slides.length - 1)) * 100) + '%';
    b.setAttribute('aria-label', 'מעבר לשקופית ' + (i + 1) + ': ' + sl.getAttribute('aria-label'));
    b.addEventListener('click', function () { go(i, 'next'); });
    thread.appendChild(b);
    return b;
  });

  function groups(sl) {
    const set = new Set();
    sl.querySelectorAll('.step').forEach(function (el) { set.add(+el.dataset.step || 1); });
    return Array.from(set).sort(function (a, b) { return a - b; });
  }
  function shown(sl) { return +(sl.dataset.shown || 0); }
  function setShown(sl, n, instant) {
    const before = shown(sl);
    sl.dataset.shown = n;
    const g = groups(sl);
    sl.querySelectorAll('.step').forEach(function (el) {
      const idx = g.indexOf(+el.dataset.step || 1);
      el.classList.toggle('on', idx < n);
      // מיקוד: שלב שכבר הוצג נחלש כשמגיע שלב חדש
      el.classList.toggle('past', idx < n - 1);
    });
    if (n > before || instant) onStep(sl, n, !!instant);
  }

  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

  function go(i, dir) {
    if (i < 0 || i >= slides.length) return;
    clearTimers();
    slides.forEach(function (sl, k) {
      const on = k === i;
      sl.classList.toggle('is-active', on);
      sl.classList.remove('from-next', 'from-prev');
      sl.setAttribute('aria-hidden', on ? 'false' : 'true');
      if ('inert' in sl) sl.inert = !on;
    });
    const sl = slides[i];
    // אנימציית הכניסה מתחילה מחדש בכל ביקור
    void sl.offsetWidth;
    sl.classList.add(dir === 'prev' ? 'from-prev' : 'from-next');
    clearSteps(sl);
    setShown(sl, dir === 'prev' ? groups(sl).length : 0, dir === 'prev');
    cur = i;
    counter.textContent = 'שקופית ' + (i + 1) + ' מתוך ' + slides.length;
    live.textContent = 'שקופית ' + (i + 1) + ' מתוך ' + slides.length + ': ' + sl.getAttribute('aria-label');
    fill.style.width = (i / (slides.length - 1)) * 100 + '%';
    knots.forEach(function (k, n) {
      k.classList.toggle('done', n < i);
      k.classList.toggle('cur', n === i);
      if (n === i) k.setAttribute('aria-current', 'step'); else k.removeAttribute('aria-current');
    });
    if (history.replaceState) history.replaceState(null, '', '#' + (i + 1));
    onEnter(sl);
    // סרטון שרץ נעצר כשעוזבים את השקופית
    document.querySelectorAll('video').forEach(function (v) { if (!sl.contains(v)) v.pause(); });
  }

  function next() {
    const sl = slides[cur];
    const n = shown(sl);
    if (n < groups(sl).length) { setShown(sl, n + 1); return; }
    go(cur + 1, 'next');
  }
  function prev() {
    const sl = slides[cur];
    const n = shown(sl);
    if (n > 0) { setShown(sl, n - 1); return; }
    go(cur - 1, 'prev');
  }

  // אנימציות שרצות בכניסה לשקופית
  function onEnter(sl) {
    if (sl.classList.contains('s-one')) {
      sl.querySelectorAll('.quote span').forEach(function (w, k) { w.style.animationDelay = (0.2 + k * 0.12) + 's'; });
    }
  }


  function clearSteps(sl) {
    if (sl.classList.contains('s-problem')) {
      sl.querySelector('#chat').textContent = '';
      sl.querySelectorAll('.cell').forEach(function (c) { c.classList.remove('hot'); });
      sl.querySelector('#rows-n').textContent = '0';
    }
    if (sl.classList.contains('s-numbers')) sl.querySelector('#minutes').textContent = '0';
  }

  // אנימציות שמתחילות כשמופיע שלב מסוים
  function onStep(sl, n, instant) {
    const fast = instant || reduce;
    if (sl.classList.contains('s-problem')) {
      if (n >= 2 && !sl.querySelector('#chat').children.length) {
        const chat = sl.querySelector('#chat');
        const status = sl.querySelector('#wa-status');
        CHAT.forEach(function (m, k) {
          const add = function () {
            const b = document.createElement('div');
            b.className = 'bubble' + (m[0] === 'י' ? ' me' : '');
            b.textContent = m[1];
            const who = document.createElement('small');
            who.textContent = m[0] === 'י' ? 'יוסי' : 'שרית';
            b.appendChild(who);
            chat.appendChild(b);
            while (chat.children.length > 14) chat.removeChild(chat.firstChild);
            status.textContent = k === CHAT.length - 1 ? 'מחובר/ת' : (m[0] === 'י' ? 'שרית מקלידה...' : 'יוסי מקליד...');
          };
          if (fast) add(); else timers.push(setTimeout(add, 250 + k * 210 + (k % 3 === 2 ? 90 : 0)));
        });
      }
      if (n >= 3 && !sl.querySelector('.cell.hot')) {
        const cells = sl.querySelectorAll('.cell');
        const num = sl.querySelector('#rows-n');
        cells.forEach(function (c, k) {
          const on = function () { c.classList.add('hot'); num.textContent = String(k + 1); };
          if (fast) on(); else timers.push(setTimeout(on, 200 + k * 40));
        });
      }
    }
    if (sl.classList.contains('s-numbers') && n >= 1) {
      const el = sl.querySelector('#minutes');
      const end = 40;
      if (fast || el.textContent === String(end)) { el.textContent = String(end); return; }
      el.textContent = '0';
      const t0 = performance.now() + 250;
      (function tick(now) {
        if (!sl.classList.contains('is-active')) return;
        const p = Math.min(1, Math.max(0, (now - t0) / 1400));
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    }
  }

  // מקלדת: בכיוון ימין לשמאל, "הבא" הוא חץ שמאלה
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('video')) return;
    const k = e.key;
    // רווח על כפתור האנימציות לוחץ עליו, ולא מעביר שקופית
    if (k === ' ' && e.target === motionBtn) return;
    if (k === 'ArrowLeft' || k === 'PageDown' || k === ' ' || k === 'Spacebar') { e.preventDefault(); next(); }
    else if (k === 'ArrowRight' || k === 'PageUp') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0, 'next'); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1, 'next'); }
  });
  document.getElementById('btn-next').addEventListener('click', next);
  document.getElementById('btn-prev').addEventListener('click', prev);

  // אנימציות: אם הן כבויות במחשב, כפתור מאפשר להפעיל אותן במצגת בלבד
  function syncMotion() {
    reduce = motionQuery.matches && !document.documentElement.classList.contains('motion-on');
    if (motionBtn) motionBtn.hidden = !reduce;
  }
  if (motionBtn) {
    motionBtn.addEventListener('click', function () {
      document.documentElement.classList.add('motion-on');
      syncMotion();
      motionBtn.blur();
      go(cur, 'next');
    });
  }
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', syncMotion);
  syncMotion();

  // החלקה בטלפון: החלקה ימינה היא "הבא", כמו בדפדוף בספר בעברית
  let sx = null, sy = null;
  document.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx > 0) next(); else prev(); }
  });

  // הסרטון: אם הקובץ עוד לא בתיקייה, מוצג מקום שמור
  const video = document.querySelector('.screen-wrap video');
  if (video) {
    const wrap = video.closest('.screen-wrap');
    const src = video.querySelector('source');
    const missing = function () { wrap.classList.add('no-video'); };
    (src || video).addEventListener('error', missing);
    video.addEventListener('loadeddata', function () { wrap.classList.remove('no-video'); });
  }

  // קוד QR לכתובת האפליקציה
  const qr = document.getElementById('qr');
  if (qr && window.QRCode) {
    new window.QRCode(qr, { text: qr.dataset.url, width: 512, height: 512, colorDark: '#2E241E', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
    const img = qr.querySelector('img');
    if (img) img.alt = 'קוד QR לאפליקציה FNH Pipeline';
  }

  const start = parseInt(location.hash.slice(1), 10);
  go(start >= 1 && start <= slides.length ? start - 1 : 0, 'next');
})();
