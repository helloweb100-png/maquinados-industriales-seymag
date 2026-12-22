/* ==========================================================================
   MAQUINADOS INDUSTRIALES SEYMAG · «Del plano a la pieza»
   Un solo motor de scroll (rAF + lerp) alimenta variables CSS por sección.
   Todo es progresivo: si algo falla, el contenido queda visible.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Único lugar con el número de WhatsApp (formato 52 + 10 dígitos) ---- */
  const WHATSAPP_NUMBER = "527225319017";

  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const TAU = Math.PI * 2;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePtr = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn('[seymag]', e); } };

  const S = { y: window.scrollY || 0, vel: 0, vw: window.innerWidth, vh: window.innerHeight, mx: .5, my: .5, t: 0 };
  const ticks = [];

  /* ---- Animación numérica: anime.js si existe, si no rAF ---- */
  function animTo(from, to, dur, cb, done) {
    if (window.anime) {
      const o = { v: from };
      window.anime({ targets: o, v: to, duration: dur, easing: 'easeOutCubic', update: () => cb(o.v), complete: () => { cb(to); if (done) done(); } });
      return;
    }
    const t0 = performance.now();
    (function step(t) {
      const k = clamp((t - t0) / dur);
      cb(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  /* ---- Generador de trazo de engrane ---- */
  function gearD(N, ro, rr, rot) {
    rot = rot || 0;
    const p = TAU / N;
    const P = (a, r) => (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2);
    let d = '';
    for (let i = 0; i < N; i++) {
      const a = rot + i * p;
      d += (i ? 'L' : 'M') + P(a - .28 * p, rr) + 'L' + P(a - .15 * p, ro) + 'L' + P(a + .15 * p, ro) + 'L' + P(a + .28 * p, rr);
      d += 'A' + rr + ' ' + rr + ' 0 0 1 ' + P(a + p - .28 * p, rr);
    }
    return d + 'Z';
  }
  function fillGears() {
    $$('[data-gear]').forEach((el) => {
      const [n, ro, rr] = el.getAttribute('data-gear').split(',').map(Number);
      el.setAttribute('d', gearD(n, ro, rr));
    });
  }

  /* ---- WhatsApp ---- */
  const MSG = {
    header: 'Hola, vi la página de Maquinados Industriales Seymag y quiero cotizar una pieza.',
    hero: 'Hola, vi la página de Maquinados Industriales Seymag y quiero cotizar una pieza.',
    general: 'Hola, vi la página de Maquinados Industriales Seymag y quiero cotizar una pieza.',
    flotante: 'Hola, vi la página de Maquinados Industriales Seymag y quiero cotizar una pieza.',
    proceso: 'Hola, tengo un plano y quiero empezar a cotizar mi pieza.',
    urgente: 'Hola, necesito una pieza urgente. Vi la página de Maquinados Industriales Seymag.',
    escala: 'Hola, estoy listo para cotizar. Vi la página de Maquinados Industriales Seymag.',
    repo: 'Hola, quiero reponer una pieza descontinuada. ¿Qué necesitan para cotizarla?',
    proyecto: 'Hola, quiero platicar sobre mi proyecto de maquinado.',
    llegar: 'Hola, ¿me compartes la ubicación del taller?'
  };
  const waLink = (text) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);

  function initWhatsApp() {
    const els = $$('[data-wa]');
    if (!WHATSAPP_NUMBER) {
      els.forEach((a) => { a.hidden = true; });
      const send = $('#send'); if (send) send.hidden = true;
      const note = $('.form__note'); if (note) note.textContent = 'Por ahora el envío por WhatsApp no está disponible.';
      return;
    }
    els.forEach((a) => {
      a.href = waLink(MSG[a.getAttribute('data-wa')] || MSG.general);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    const fab = $('#fab');
    if (fab && !reduce) {
      setTimeout(() => { fab.classList.add('tip'); setTimeout(() => fab.classList.remove('tip'), 6000); }, 6000);
    }
  }

  /* ---- Cargador ---- */
  function initLoader() {
    const L = $('#loader'), bar = $('#lbar'), pct = $('#lpct');
    if (!L) { document.body.classList.remove('is-loading'); return; }
    let closed = false;
    const finish = () => {
      if (closed) return; closed = true;
      L.classList.add('is-out');
      document.body.classList.remove('is-loading');
      setTimeout(() => L.classList.add('done'), 900);
    };
    if (reduce) { finish(); return; }
    if (bar) bar.style.animation = 'none';
    animTo(0, 100, 1400, (v) => {
      if (pct) pct.textContent = String(Math.round(v)).padStart(3, '0');
      if (bar) bar.style.transform = 'scaleX(' + (v / 100) + ')';
    });
    setTimeout(finish, 1550);
  }

  /* ---- Menú móvil ---- */
  function initMenu() {
    const b = $('#burger'); if (!b) return;
    const set = (open) => {
      document.body.classList.toggle('menu-open', open);
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };
    b.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
    $$('#menu a').forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); b.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024) set(false); });
  }

  /* ---- Revelado a prueba de fallos (IO + geometría + temporizador) ---- */
  const watch = [];
  function addWatch(el, fn, th) {
    if (!el) return;
    const w = { el, fn, done: false };
    watch.push(w);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting && !w.done) { w.done = true; io.disconnect(); safe(() => fn(el)); } });
      }, { threshold: th || .12, rootMargin: '0px 0px -6% 0px' });
      io.observe(el);
    }
  }
  function sweep() {
    const vh = window.innerHeight;
    watch.forEach((w) => {
      if (w.done) return;
      const r = w.el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh * .94) { w.done = true; safe(() => w.fn(w.el)); }
    });
  }
  let sweepQueued = false;
  function queueSweep() {
    if (sweepQueued) return; sweepQueued = true;
    requestAnimationFrame(() => { sweepQueued = false; sweep(); });
  }
  function initReveal() {
    $$('.rv, .rv3d').forEach((el) => addWatch(el, (e) => { e.classList.add('in'); setTimeout(() => e.classList.add('done'), 2200); }));
    addWatch($('.mq'), (e) => e.classList.add('in'), .05);
    addWatch($('#map'), (e) => e.classList.add('in'), .2);
    window.addEventListener('scroll', queueSweep, { passive: true });
    window.addEventListener('resize', queueSweep);
    setTimeout(sweep, 2000);
    setTimeout(sweep, 4500);
    setTimeout(sweep, 400);
  }

  /* ---- Contadores ---- */
  function initCounters() {
    $$('[data-count]').forEach((el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      addWatch(el, () => {
        if (reduce) return;
        animTo(0, target, 1400, (v) => { el.textContent = String(Math.round(v)); });
      }, .5);
    });
  }

  /* ---- Manifiesto: palabras ---- */
  let manifWords = [], manifLast = -1;
  function initManifest() {
    const h = $('[data-scrub]'); if (!h || reduce) return;
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w'; s.setAttribute('aria-hidden', 'true');
      s.textContent = w; s.style.opacity = '.18';
      h.appendChild(s);
      if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
      manifWords.push(s);
    });
  }
  function manifUpdate(p) {
    if (!manifWords.length) return;
    const q = clamp((p - .1) / .36);
    if (Math.abs(q - manifLast) < .002) return;
    manifLast = q;
    const n = manifWords.length;
    manifWords.forEach((s, i) => {
      const o = clamp((q - (i / n) * .88) / .12);
      s.style.opacity = (.18 + .82 * o).toFixed(3);
    });
  }

  /* ---- Cajetín: líneas + escritura ---- */
  function initBlock() {
    const block = $('#block'); if (!block) return;
    $$('.cell', block).forEach((c, i) => c.style.setProperty('--n', i));
    addWatch(block, () => {
      block.classList.add('in');
      if (reduce) return;
      $$('[data-type]', block).forEach((v, i) => {
        const txt = v.textContent;
        setTimeout(() => {
          v.textContent = ''; v.classList.add('typing');
          let k = 0;
          const iv = setInterval(() => {
            k++; v.textContent = txt.slice(0, k);
            if (k >= txt.length) { clearInterval(iv); v.classList.remove('typing'); }
          }, 20);
        }, 500 + i * 300);
      });
    }, .2);
  }

  /* ---- Horario en vivo ---- */
  function initHours() {
    const live = $('#live'), txt = $('#liveTxt'); if (!live || !txt) return;
    const days = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
    const long = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
    const sched = { 0: null, 1: [480, 1020], 2: [480, 1020], 3: [480, 1020], 4: [480, 1020], 5: [480, 1020], 6: [480, 780] };
    const hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    function update() {
      let d, mins;
      try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
        const get = (t) => (parts.find((p) => p.type === t) || {}).value;
        d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
        mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
      } catch (e) { const n = new Date(); d = n.getDay(); mins = n.getHours() * 60 + n.getMinutes(); }
      if (d < 0) d = 0;
      $$('.hrs tr').forEach((tr) => tr.classList.toggle('is-today', tr.getAttribute('data-days').split(' ').indexOf(String(d)) > -1));
      const s = sched[d];
      if (s && mins >= s[0] && mins < s[1]) {
        live.classList.remove('is-closed');
        txt.textContent = 'Abierto ahora — cerramos a las ' + hm(s[1]);
        return;
      }
      live.classList.add('is-closed');
      let when = null;
      if (s && mins < s[0]) when = 'hoy a las ' + hm(s[0]);
      else {
        for (let k = 1; k <= 7; k++) {
          const nd = (d + k) % 7;
          if (sched[nd]) { when = (k === 1 ? 'mañana' : long[nd]) + ' a las ' + hm(sched[nd][0]); break; }
        }
      }
      txt.textContent = 'Cerrado — abrimos ' + when + (d === 0 ? ' (urgencias por WhatsApp)' : '');
    }
    update();
    setInterval(update, 60000);
  }

  /* ---- Acordeón de materiales ---- */
  function initMaterials() {
    const mats = $$('.mat'); if (!mats.length) return;
    let cur = Math.max(0, mats.findIndex((m) => m.classList.contains('is-open')));
    let touched = false, hover = false;
    const open = (i) => {
      cur = i;
      mats.forEach((m, k) => {
        const on = k === i;
        m.classList.toggle('is-open', on);
        const b = $('.mat__hit', m); if (b) b.setAttribute('aria-expanded', String(on));
      });
    };
    mats.forEach((m, i) => {
      const b = $('.mat__hit', m);
      b.addEventListener('click', () => { touched = true; open(i); });
      if (finePtr) m.addEventListener('mouseenter', () => { touched = true; open(i); });
    });
    const acc = $('#acc');
    if (acc) { acc.addEventListener('mouseenter', () => { hover = true; }); acc.addEventListener('mouseleave', () => { hover = false; }); acc.addEventListener('focusin', () => { hover = true; }); acc.addEventListener('focusout', () => { hover = false; }); }
    if (!reduce) setInterval(() => { if (!touched && !hover && !document.hidden) open((cur + 1) % mats.length); }, 5000);
  }

  /* ---- Formulario ---- */
  function initForm() {
    const f = $('#form'); if (!f) return;
    const nom = $('#f-nom'), srv = $('#f-srv'), emp = $('#f-emp'), cant = $('#f-cant'), msg = $('#f-msg');
    const setErr = (inp, id, text) => {
      const p = $('#' + id); p.textContent = text;
      inp.setAttribute('aria-invalid', text ? 'true' : 'false');
    };
    const vNom = () => { const ok = nom.value.trim().length >= 2; setErr(nom, 'e-nom', ok ? '' : 'Escribe tu nombre para saber con quién hablamos.'); return ok; };
    const vSrv = () => { const ok = !!srv.value; setErr(srv, 'e-srv', ok ? '' : 'Elige qué necesitas.'); return ok; };
    nom.addEventListener('blur', vNom); srv.addEventListener('change', vSrv);
    nom.addEventListener('input', () => { if (nom.getAttribute('aria-invalid') === 'true') vNom(); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const a = vNom(), b = vSrv();
      if (!a) { nom.focus(); return; }
      if (!b) { srv.focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      let t = 'Hola, soy ' + nom.value.trim();
      if (emp.value.trim()) t += ' de ' + emp.value.trim();
      t += '. Necesito: ' + srv.value + '.';
      if (cant.value.trim()) t += ' Cantidad: ' + cant.value.trim() + '.';
      if (msg.value.trim()) t += ' ' + msg.value.trim().replace(/[.\s]+$/, '') + '.';
      t += ' (Enviado desde la página de Maquinados Industriales Seymag)';
      const btn = $('#send');
      btn.classList.add('sending');
      const w = window.open(waLink(t), '_blank', 'noopener');
      if (!w) window.location.href = waLink(t);
      setTimeout(() => btn.classList.remove('sending'), 700);
    });
  }

  /* ---- Cursor CAD ---- */
  function initCursor() {
    if (!finePtr || reduce) return;
    const c = document.createElement('div');
    c.className = 'cur'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<div class="cur__r"></div><div class="cur__t">X 0000 · Y 0000</div>';
    document.body.appendChild(c);
    const t = $('.cur__t', c);
    let x = S.vw / 2, y = S.vh / 2, tx = x, ty = y, last = '';
    window.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; S.mx = tx / S.vw; S.my = ty / S.vh; }, { passive: true });
    document.addEventListener('pointerover', (e) => { c.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,summary,input,select,textarea,label'))); });
    ticks.push(() => {
      x = lerp(x, tx, .22); y = lerp(y, ty, .22);
      c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      const s = 'X ' + String(Math.round(tx)).padStart(4, '0') + ' · Y ' + String(Math.round(ty + S.y)).padStart(4, '0');
      if (s !== last) { t.textContent = s; last = s; }
    });
  }

  /* ---- Visor 3D del hero + tarjetas bento ---- */
  function initTilt() {
    const tilt = $('#visorTilt');
    if (tilt && finePtr && !reduce) {
      let rx = 0, ry = 0;
      ticks.push(() => {
        const tY = S.vw >= 1024 ? (S.mx - .5) * 12 : 0, tX = S.vw >= 1024 ? -(S.my - .5) * 12 : 0;
        rx = lerp(rx, tX, .08); ry = lerp(ry, tY, .08);
        tilt.style.setProperty('--trx', rx.toFixed(2) + 'deg');
        tilt.style.setProperty('--try', ry.toFixed(2) + 'deg');
      });
    }
    $$('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left), py = (e.clientY - r.top);
        card.style.setProperty('--mx', px + 'px'); card.style.setProperty('--my', py + 'px');
        if (finePtr && !reduce && e.pointerType === 'mouse') {
          card.style.setProperty('--ry', ((px / r.width - .5) * 10).toFixed(2) + 'deg');
          card.style.setProperty('--rx', (-(py / r.height - .5) * 10).toFixed(2) + 'deg');
        }
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---- Canvas del hero: engranes CAD engranados + chispas + cotas ---- */
  function initHero() {
    const cv = $('#heroCv'); if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    let W = 0, H = 0, dpr = 1, vis = true, rot = 0, last = performance.now(), sparks = [], px = 0, py = 0, acc = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
    }
    function gear(cx, cy, N, rp, m, rt, alpha) {
      const ro = rp + m * .9, rr = rp - m * 1.1, p = TAU / N;
      ctx.save();
      ctx.globalAlpha = alpha; ctx.strokeStyle = '#1F5BFF'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(31,91,255,.65)'; ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const a = rt + i * p;
        const pt = (aa, r) => [cx + r * Math.cos(aa), cy + r * Math.sin(aa)];
        const p0 = pt(a - .28 * p, rr), p1 = pt(a - .15 * p, ro), p2 = pt(a + .15 * p, ro), p3 = pt(a + .28 * p, rr);
        if (i === 0) ctx.moveTo(p0[0], p0[1]); else ctx.lineTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]);
        ctx.arc(cx, cy, rr, a + .28 * p, a + p - .28 * p);
      }
      ctx.closePath(); ctx.stroke();
      ctx.shadowBlur = 0; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, rp * .16, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, rp * .66, 0, TAU); ctx.globalAlpha = alpha * .5; ctx.stroke();
      for (let k = 0; k < 6; k++) { const a = rt + k * TAU / 6 + p / 2; ctx.beginPath(); ctx.arc(cx + rp * .42 * Math.cos(a), cy + rp * .42 * Math.sin(a), rp * .1, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = alpha * .8; ctx.beginPath();
      for (let k = 0; k < 2; k++) { const a = rt + k * Math.PI / 2; ctx.moveTo(cx - rp * .28 * Math.cos(a), cy - rp * .28 * Math.sin(a)); ctx.lineTo(cx + rp * .28 * Math.cos(a), cy + rp * .28 * Math.sin(a)); }
      ctx.stroke();
      ctx.setLineDash([5, 7]); ctx.globalAlpha = alpha * .55; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - ro * 1.12, cy); ctx.lineTo(cx + ro * 1.12, cy); ctx.moveTo(cx, cy - ro * 1.12); ctx.lineTo(cx, cy + ro * 1.12); ctx.stroke();
      ctx.restore();
    }
    function dim(x1, y1, x2, y2, label, a) {
      if (a < .02) return;
      const ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang), ny = Math.cos(ang);
      ctx.save(); ctx.globalAlpha = a * .9; ctx.strokeStyle = '#0A2A8C'; ctx.fillStyle = '#0A2A8C'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.moveTo(x1 + nx * 9, y1 + ny * 9); ctx.lineTo(x1 - nx * 9, y1 - ny * 9);
      ctx.moveTo(x2 + nx * 9, y2 + ny * 9); ctx.lineTo(x2 - nx * 9, y2 - ny * 9);
      ctx.stroke();
      [[x1, y1, 1], [x2, y2, -1]].forEach(([x, y, s]) => {
        const ca = ang * 1, dx = Math.cos(ca) * s, dy = Math.sin(ca) * s;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 9 + nx * 3.5, y + dy * 9 + ny * 3.5); ctx.lineTo(x + dx * 9 - nx * 3.5, y + dy * 9 - ny * 3.5); ctx.closePath(); ctx.fill();
      });
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      ctx.font = '500 12px "JetBrains Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = '#EEF1F6'; ctx.fillRect(mx - tw / 2, my - 9, tw, 18);
      ctx.fillStyle = '#0A2A8C'; ctx.fillText(label, mx, my + 1);
      ctx.restore();
    }
    function draw(dt, now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const R1 = .30 * Math.min(W, H), m = 2 * R1 / 24, R2 = m * 6, R3 = m * 9;
      const small = W < 700;
      const c1 = { x: W * (small ? .74 : .74) + px, y: H * (small ? .33 : .42) + py };
      const t12 = 2.2, t23 = 2.95;
      const c2 = { x: c1.x + (R1 + R2) * Math.cos(t12), y: c1.y + (R1 + R2) * Math.sin(t12) };
      const c3 = { x: c2.x + (R2 + R3) * Math.cos(t23), y: c2.y + (R2 + R3) * Math.sin(t23) };
      const r1 = rot;
      const r2 = t12 + Math.PI - Math.PI / 12 - (r1 - t12) * 24 / 12;
      const r3 = t23 + Math.PI - Math.PI / 18 - (r2 - t23) * 12 / 18;
      gear(c1.x, c1.y, 24, R1, m, r1, 1);
      gear(c2.x, c2.y, 12, R2, m, r2, .55);
      gear(c3.x, c3.y, 18, R3, m, r3, .5);
      // cotas animadas
      const cyc = (k) => clamp(Math.sin(now * .0006 + k * 2.2) * 1.7);
      const phi = -.5, ux = Math.cos(phi), uy = Math.sin(phi), nx = -uy, ny = ux, off = R1 * 1.22;
      dim(c1.x - ux * R1 + nx * off, c1.y - uy * R1 + ny * off, c1.x + ux * R1 + nx * off, c1.y + uy * R1 + ny * off, 'Ø', cyc(0));
      dim(c2.x, c2.y, c2.x + R2 * Math.cos(-2.4), c2.y + R2 * Math.sin(-2.4), 'R', cyc(1));
      dim(c3.x - R3, c3.y + R3 + 26, c3.x + R3, c3.y + R3 + 26, '±', cyc(2));
      // chispas
      const cx = c1.x + R1 * Math.cos(t12), cy = c1.y + R1 * Math.sin(t12);
      if (dt > 0) {
        acc += dt * 26;
        while (acc >= 1 && sparks.length < 60) {
          acc -= 1;
          const dir = Math.random() < .5 ? -1 : 1, sp = 60 + Math.random() * 190;
          sparks.push({ x: cx, y: cy, vx: -Math.sin(t12) * sp * dir + (Math.random() - .5) * 60, vy: Math.cos(t12) * sp * dir * .5 - Math.random() * 150, life: 0, max: 600 + Math.random() * 300 });
        }
        acc = Math.min(acc, 2);
        sparks = sparks.filter((s) => {
          s.life += dt * 1000; if (s.life > s.max) return false;
          s.vy += 320 * dt; s.x += s.vx * dt; s.y += s.vy * dt; return true;
        });
      }
      ctx.save();
      ctx.lineCap = 'round';
      sparks.forEach((s) => {
        const k = 1 - s.life / s.max;
        ctx.globalAlpha = k;
        ctx.strokeStyle = 'rgba(255,122,26,1)'; ctx.lineWidth = 1.8; ctx.shadowColor = 'rgba(255,122,26,.9)'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .035, s.y - s.vy * .035); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,230,160,1)'; ctx.lineWidth = .8; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .015, s.y - s.vy * .015); ctx.stroke();
      });
      ctx.restore();
      if (!sparks.length && reduce) { /* cuadro estático sin chispas */ }
    }
    size();
    window.addEventListener('resize', () => { size(); if (reduce) draw(0, 0); });
    if (reduce) { rot = .4; draw(0, 1800); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(cv);
    ticks.push((now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!vis || document.hidden) return;
      const tpx = (S.mx - .5) * 28, tpy = (S.my - .5) * 28;
      px = lerp(px, tpx, .06); py = lerp(py, tpy, .06);
      rot += dt * .1047 + clamp(S.vel, -40, 40) * .002;
      draw(dt, now);
    });
  }

  /* ---- Engrane 3D extruido + chispas del cierre ---- */
  function initFinal() {
    const g = $('#g3d'), fin = $('#final'); if (!g || !fin) return;
    const NS = 'http://www.w3.org/2000/svg';
    const d = gearD(24, 200, 170) + 'M52 0A52 52 0 1 0 -52 0A52 52 0 1 0 52 0Z';
    const L = 14;
    for (let i = 0; i < L; i++) {
      const k = i / (L - 1);
      const r = Math.round(lerp(110, 31, k)), gg = Math.round(lerp(78, 91, k)), b = Math.round(lerp(26, 255, k));
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', '-220 -220 440 440');
      s.style.transform = 'translateZ(' + (i * 3) + 'px)';
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); p.setAttribute('fill-rule', 'evenodd');
      p.setAttribute('fill', 'rgb(' + r + ',' + gg + ',' + b + ')');
      p.setAttribute('fill-opacity', (.55 + .45 * k).toFixed(2));
      if (i === L - 1) { p.setAttribute('stroke', 'rgba(255,255,255,.85)'); p.setAttribute('stroke-width', '1.6'); }
      s.appendChild(p); g.appendChild(s);
    }
    let vis = false;
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(fin);
    else vis = true;
    if (reduce) { g.style.setProperty('--rot', '20deg'); return; }
    ticks.push((now) => { if (vis) g.style.setProperty('--rot', ((now / 1000) * 7 + S.y * .04).toFixed(2) + 'deg'); });

    // chispas
    const cv = $('#finalCv'); if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    let W = 0, H = 0, sp = [], next = 0, last = performance.now();
    const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = Math.round(W); cv.height = Math.round(H); };
    size(); window.addEventListener('resize', size);
    ticks.push((now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!vis) return;
      if (now > next) {
        next = now + 700 + Math.random() * 900;
        const x = W * (.55 + Math.random() * .4), y = H * (.08 + Math.random() * .3);
        for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 160; sp.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0, max: 700 + Math.random() * 400 }); }
      }
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      sp = sp.filter((s) => {
        s.life += dt * 1000; if (s.life > s.max) return false;
        s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.globalAlpha = 1 - s.life / s.max; ctx.strokeStyle = '#FF7A1A'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .03, s.y - s.vy * .03); ctx.stroke();
        return true;
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    });
  }

  /* ---- Marquesina ---- */
  function initMarquee() {
    const rows = $$('.mq__row'); if (!rows.length || reduce) return;
    root.classList.add('mq-js');
    const st = rows.map((r) => ({ r, tr: $('.mq__track', r), dir: parseFloat(r.getAttribute('data-dir')) || -1, x: 0, half: 1, init: false }));
    let vis = true, sk = 0;
    const band = $('#mq');
    if ('IntersectionObserver' in window && band) new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { rootMargin: '80px' }).observe(band);
    ticks.push(() => {
      if (!vis) return;
      const tsk = clamp(S.vel * .22, -6, 6);
      sk = lerp(sk, tsk, .08);
      st.forEach((o) => {
        o.half = o.tr.scrollWidth / 2 || 1;
        if (!o.init) { o.x = o.dir < 0 ? 0 : -o.half; o.init = true; }
        const sp = (.6 + Math.abs(S.vel) * .5) * o.dir;
        o.x += sp;
        if (o.dir < 0 && o.x <= -o.half) o.x += o.half;
        if (o.dir > 0 && o.x >= 0) o.x -= o.half;
        o.tr.style.transform = 'translate3d(' + o.x.toFixed(2) + 'px,0,0)';
        o.r.style.transform = 'skewX(' + sk.toFixed(2) + 'deg)';
      });
    });
  }

  /* ---- Reposición: escaneo ---- */
  function initScan() {
    const box = $('#scanBox'); if (!box) return;
    const pct = $('#scanPct');
    if (reduce) return;
    let vis = false;
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { threshold: .1 }).observe(box);
    ticks.push((now) => {
      if (!vis) return;
      const t = (now % 3500) / 3500;
      box.style.setProperty('--sc', t.toFixed(4));
      box.style.setProperty('--sg', clamp(t * 1.25).toFixed(3));
      if (pct) pct.textContent = String(Math.round(t * 100)).padStart(3, '0');
    });
  }

  /* ---- Paralaje genérico ---- */
  function initParallax() {
    if (reduce) return;
    const els = $$('[data-par]').map((el) => ({ el, f: parseFloat(el.getAttribute('data-par')) || .08 }));
    ticks.push(() => {
      els.forEach((o) => {
        const r = o.el.getBoundingClientRect();
        if (r.height === 0 || r.bottom < -200 || r.top > S.vh + 200) return;
        o.el.style.setProperty('--py', (-((r.top + r.height / 2) - S.vh / 2) * o.f).toFixed(1) + 'px');
      });
    });
  }

  /* ---- Visor ampliado (FLIP) ---- */
  function initViewer() {
    const panels = $$('.panel'), V = $('#viewer'), img = $('#vimg'), cap = $('#vcap');
    const bx = $('#vx'), bp = $('#vp'), bn = $('#vn');
    if (!panels.length || !V) return;
    const data = panels.map((p) => { const im = $('img', p); return { src: im.currentSrc || im.src, alt: im.alt, cap: $('figcaption', p).textContent, thumb: $('.panel__img', p) }; });
    let idx = 0, isOpen = false, lastFocus = null;
    const ease = 'cubic-bezier(.22,.8,.2,1)';
    function flyFrom(thumb, reverse, done) {
      const f = img.getBoundingClientRect(), s = thumb.getBoundingClientRect();
      if (!f.width || s.right < 0 || s.left > S.vw) { img.style.transition = 'opacity .4s'; img.style.opacity = reverse ? '0' : '1'; if (done) setTimeout(done, 420); return; }
      const sc = s.width / f.width;
      const tf = 'translate(' + (s.left - f.left) + 'px,' + (s.top - f.top) + 'px) scale(' + sc + ')';
      if (!reverse) {
        img.style.transition = 'none'; img.style.transform = tf; img.style.opacity = '1';
        img.getBoundingClientRect();
        img.style.transition = 'transform .6s ' + ease; img.style.transform = 'none';
      } else {
        img.style.transition = 'transform .6s ' + ease + ', opacity .5s .1s'; img.style.transform = tf; img.style.opacity = '0';
      }
      if (done) setTimeout(done, 620);
    }
    function load(i) { idx = i; img.src = data[i].src; img.alt = data[i].alt; cap.textContent = data[i].cap; }
    function open(i) {
      lastFocus = document.activeElement; load(i); isOpen = true;
      V.hidden = false; document.body.classList.add('no-scroll');
      V.getBoundingClientRect();
      const go = () => { V.classList.add('on'); flyFrom(data[i].thumb, false); };
      img.style.transform = 'none'; img.style.opacity = '0'; img.style.transition = 'none';
      if (img.complete && img.naturalWidth) requestAnimationFrame(go); else img.onload = () => { img.onload = null; go(); };
      bx.focus();
    }
    function close() {
      if (!isOpen) return; isOpen = false;
      V.classList.remove('on');
      flyFrom(data[idx].thumb, true, () => { V.hidden = true; document.body.classList.remove('no-scroll'); img.style.transform = 'none'; if (lastFocus && lastFocus.focus) lastFocus.focus(); });
    }
    function step(d) {
      const n = (idx + d + data.length) % data.length;
      img.style.transition = 'opacity .25s'; img.style.opacity = '0';
      setTimeout(() => { load(n); const show = () => { img.style.transform = 'none'; img.style.opacity = '1'; }; if (img.complete && img.naturalWidth) show(); else img.onload = () => { img.onload = null; show(); }; }, 260);
    }
    panels.forEach((p, i) => $('.panel__open', p).addEventListener('click', () => open(i)));
    bx.addEventListener('click', close); bp.addEventListener('click', () => step(-1)); bn.addEventListener('click', () => step(1));
    V.addEventListener('click', (e) => { if (e.target === V) close(); });
    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'Tab') {
        const f = [bx, bp, bn], i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  }

  /* ---- Motor de scroll por secciones ---- */
  const handlers = {};
  function initEngine() {
    const pinOn = !reduce;
    if (pinOn) root.classList.add('pin-on');
    const heroEl = $('#hdr');
    const prog = { sp: 0 };
    let lastY = S.y, hidden = false;

    // Secciones con progreso
    const secs = $$('[data-p]').map((el) => ({ el, id: el.id, type: el.getAttribute('data-p'), cur: 0, tgt: 0, set: -1 }));

    // Proceso
    const proc = $('#proceso');
    const procImgs = $$('.pr-img'), procSteps = $$('.step', proc || document);
    let procIdx = -1;
    handlers.proceso = (p) => {
      if (!root.classList.contains('pin-proc')) return;
      const i = Math.min(3, Math.floor(p * 4 + .0001));
      if (i === procIdx) return;
      procIdx = i;
      proc.querySelector('.proc__stage').style.setProperty('--s', i);
      procSteps.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.classList.toggle('is-past', k < i); });
      procImgs.forEach((im, k) => im.classList.toggle('is-on', k <= i));
    };

    // Apertura en grande
    const open = $('#escala');
    handlers.escala = (p) => {
      const e = clamp(p / .6), ee = e * e * (3 - 2 * e);
      open.style.setProperty('--e', ee.toFixed(4));
      open.style.setProperty('--py', ((p - .5) * -60).toFixed(1) + 'px');
      open.classList.toggle('t-on', p > .45);
      open.classList.toggle('o-end', p > .85);
    };

    // Galería horizontal
    const gal = $('#piezas'), track = $('#galTrack'), panels = $$('.panel'), galCur = $('#galCur'), galFill = $('#galFill');
    let maxX = 0, galIdx = -1;
    function measureGal() {
      if (!gal || !track) return;
      if (!root.classList.contains('pin-on')) { gal.style.height = ''; return; }
      maxX = Math.max(0, track.offsetWidth - S.vw);
      gal.style.height = (maxX + S.vh) + 'px';
    }
    handlers.piezas = (p) => {
      if (!root.classList.contains('pin-on')) return;
      track.style.transform = 'translate3d(' + (-p * maxX).toFixed(1) + 'px,0,0)';
      panels.forEach((pn) => {
        const r = pn.getBoundingClientRect();
        if (r.right < -100 || r.left > S.vw + 100) return;
        const c = (r.left + r.width / 2 - S.vw / 2) / S.vw;
        pn.style.setProperty('--px', clamp(-c * 14, -12, 12).toFixed(2) + '%');
      });
      if (galFill) galFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      const i = Math.round(p * (panels.length - 1)) + 1;
      if (i !== galIdx && galCur) { galIdx = i; galCur.textContent = String(i).padStart(2, '0'); }
    };

    // Reposición
    const repo = $('#reposicion');
    handlers.reposicion = (p) => {
      repo.style.setProperty('--rb', ((p - .5) * -70).toFixed(1) + 'px');
      repo.style.setProperty('--ra', ((p - .5) * 50).toFixed(1) + 'px');
    };

    // Manifiesto
    handlers.manifiesto = manifUpdate;

    // Final: relleno del wordmark
    const wm = $('.wm');
    handlers.final = () => {
      if (!wm) return;
      const r = wm.getBoundingClientRect();
      wm.style.setProperty('--f', clamp((S.vh * .98 - r.top) / (S.vh * .55)).toFixed(3));
    };

    function modeLayout() {
      root.classList.toggle('pin-proc', pinOn && S.vw >= 768);
      procIdx = -1;
      measureGal();
    }
    modeLayout();
    window.addEventListener('resize', () => { S.vw = window.innerWidth; S.vh = window.innerHeight; modeLayout(); });
    window.addEventListener('load', modeLayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(modeLayout);
    setTimeout(modeLayout, 1500);

    ticks.unshift(() => {
      // Scroll y velocidad
      const y = window.scrollY || window.pageYOffset || 0;
      const dy = y - lastY;
      S.vel = lerp(S.vel, dy, .18);
      if (Math.abs(S.vel) < .01) S.vel = 0;

      // Encabezado y progreso
      const max = Math.max(1, document.documentElement.scrollHeight - S.vh);
      prog.sp = clamp(y / max);
      heroEl.style.setProperty('--sp', prog.sp.toFixed(4));
      heroEl.style.setProperty('--sg', (y * .5).toFixed(1) + 'deg');
      if (!document.body.classList.contains('menu-open')) {
        if (y > 140 && dy > 3 && !hidden) { hidden = true; heroEl.classList.add('hide'); }
        else if ((dy < -3 || y <= 140) && hidden) { hidden = false; heroEl.classList.remove('hide'); }
      }
      lastY = y; S.y = y;

      // Progreso por sección
      secs.forEach((s) => {
        const r = s.el.getBoundingClientRect();
        if (s.type === 'pin') {
          const total = r.height - S.vh;
          s.tgt = total > 0 ? clamp(-r.top / total) : 0;
        } else {
          s.tgt = clamp((S.vh - r.top) / (S.vh + r.height));
        }
        const near = r.bottom > -S.vh && r.top < S.vh * 2;
        if (!near && s.set !== -1) return;
        s.cur = Math.abs(s.tgt - s.cur) < .0005 ? s.tgt : lerp(s.cur, s.tgt, .09);
        if (Math.abs(s.cur - s.set) > .0003 || s.set === -1) {
          s.set = s.cur;
          s.el.style.setProperty('--p', s.cur.toFixed(4));
          const h = handlers[s.id]; if (h) h(s.cur);
        }
      });
    });
  }

  /* ---- Bucle único ---- */
  function startLoop() {
    function frame(now) {
      S.t = now;
      for (let i = 0; i < ticks.length; i++) { try { ticks[i](now); } catch (e) { /* un efecto roto no detiene el resto */ } }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---- Versión estática de progreso (movimiento reducido) ---- */
  function initStaticScroll() {
    const hdr = $('#hdr');
    let lastY = 0;
    const upd = () => {
      const y = window.scrollY || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      hdr.style.setProperty('--sp', clamp(y / max).toFixed(4));
      lastY = y;
    };
    window.addEventListener('scroll', upd, { passive: true });
    upd();
    window.addEventListener('resize', () => { S.vw = window.innerWidth; S.vh = window.innerHeight; });
  }

  /* ---- Arranque ---- */
  fillGears();
  safe(initWhatsApp);
  safe(initLoader);
  safe(initMenu);
  safe(initManifest);
  safe(initReveal);
  safe(initCounters);
  safe(initBlock);
  safe(initHours);
  safe(initMaterials);
  safe(initForm);
  safe(initTilt);
  safe(initHero);
  safe(initFinal);
  safe(initMarquee);
  safe(initScan);
  safe(initParallax);
  safe(initViewer);
  safe(initCursor);
  window.addEventListener('pointermove', (e) => { S.mx = e.clientX / S.vw; S.my = e.clientY / S.vh; }, { passive: true });
  window.addEventListener('resize', () => { S.vw = window.innerWidth; S.vh = window.innerHeight; });
  if (reduce) {
    safe(initStaticScroll);
  } else {
    safe(initEngine);
    startLoop();
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener) {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => window.location.reload());
  }
})();
