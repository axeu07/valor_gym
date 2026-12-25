/* Valor Strength, mockup A: the shell (intro, menu, doodles), the two Hairline figures and the wall. The live parts are in live.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* intro: the two strokes of the V, once per visit */
  if (!root.classList.contains('no-intro')) {
    try { sessionStorage.setItem('valor-a-intro', '1'); } catch (e) { /* private mode */ }
    setTimeout(() => root.classList.add('intro-done'), 1150);
  }

  /* menu */
  const menu = $('.nav__menu'), sheet = $('#sheet');
  const setMenu = (open) => { menu.setAttribute('aria-expanded', open); sheet.hidden = !open; menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => setMenu(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); menu.focus(); } });

  /* clips play only while on screen */
  if (!calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: 0.2 });
    $$('video[data-play]').forEach((v) => io.observe(v));
  }

  /* doodles draw themselves when they arrive */
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-drawn'); seen.unobserve(e.target); } }), { threshold: 0.4 });
  $$('.doodle').forEach((d) => seen.observe(d));

  /* Hairline: a figure on the engine from @lucasmarkes/hairline. The plate stack picks the weight. */
  let lap = false; // true while a figure is only showing itself off
  const figure = (stage, fig, read, value) => {
    HL.inject(document);
    stage.setAttribute('data-hairline', fig.name); stage.setAttribute('role', 'img'); stage.setAttribute('aria-label', fig.means);
    const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
    const api = fig.mount({ stage, svg, read: { set textContent(v) { read(String(v)); }, get textContent() { return ''; } } }, value);
    // nobody is pointing on a phone, so the figure shows its trick once when it arrives
    if (!calm) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setTimeout(() => { lap = true; HL.tour(stage, fig.tour, (i) => { if (i === fig.tour.length - 1) setTimeout(() => { lap = false; }, 80); }); }, 500); } }, { threshold: 0.7 }); io.observe(stage); }
    ['pointerenter', 'pointermove', 'pointerdown'].forEach((t) => stage.addEventListener(t, (e) => { if (e.isTrusted) lap = false; }, true)); // a real hand takes over
    return api;
  };
  const FIGS = {
    loadout(fig) {
      const stage = $('#stage'), box = $('.plates'), KG = ['25', '20', '15', '10', '5', '2.5'];
      box.innerHTML = KG.map((k) => `<button type="button" aria-pressed="${k === '10'}" data-kg="${k}">${k}<small> kg</small></button>`).join('');
      figure(stage, fig, (t) => { if (t === 'rest' || lap || $('#rep.is-up')) return; const n = t.replace(' kg', ''); $$('button', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.kg === n)); dispatchEvent(new CustomEvent('valor:plate', { detail: +n })); FEEL.clank(+n / 25); }, 22);
      const Y = { 25: 268, 20: 246, 15: 218, 10: 184, 5: 150, 2.5: 112 };
      box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; lap = false; const r = stage.getBoundingClientRect(); stage.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', pointerId: 1, bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + (Y[b.dataset.kg] / 320) * r.height })); });
    },
  };
  window.hairline = (fig) => FIGS[fig.name]?.(fig);

  /* the wall */
  const board = $('#board'), ctx = board.getContext('2d');
  const css = getComputedStyle(root);
  const INK = { white: css.getPropertyValue('--color-ink').trim(), lime: css.getPropertyValue('--color-accent').trim() };
  const LIB = {}; $$('.defs symbol').forEach((s) => { LIB[s.id] = { d: $('path', s).getAttribute('d'), box: s.getAttribute('viewBox').split(' ').map(Number) }; });
  const HOUSE = [ // x, y as shares of the wall, height share, tilt
    ['d-smile', .08, .16, .24, -8], ['d-bolt', .24, .1, .26, 10], ['d-bar', .4, .2, .13, -6], ['d-crown', .66, .12, .17, 7], ['d-star', .9, .14, .2, 12],
    ['d-x', .12, .8, .09, 4], ['d-wave', .32, .86, .08, -3], ['d-arrow', .55, .78, .15, 0], ['d-star', .73, .8, .13, -14], ['d-bolt', .92, .7, .24, -10],
  ];
  const WORDS = [['no weak days', .2, .53, .11, -5], ['this is your sign', .77, .48, .1, 4]];
  let ink = 'lime', marks = [], drips = [], stroke = null, still = 0, W = 0, H = 0, stampNext = false, stampI = 0;
  const STAMPS = ['d-bolt', 'd-smile', 'd-star', 'd-crown', 'd-bar'];
  const noise = document.createElement('canvas'); noise.width = noise.height = 160;
  { const n = noise.getContext('2d'), im = n.createImageData(160, 160); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 18; } n.putImageData(im, 0, 0); }

  const glyph = (id, x, y, h, tilt, color, w) => {
    const g = LIB[id], k = (h * H) / g.box[3];
    ctx.save(); ctx.translate(x * W, y * H); ctx.rotate(tilt * Math.PI / 180); ctx.scale(k, k); ctx.translate(-g.box[2] / 2, -g.box[3] / 2);
    ctx.strokeStyle = color; ctx.lineWidth = w / k; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(new Path2D(g.d)); ctx.restore();
  };
  const paint = () => {
    ctx.fillStyle = css.getPropertyValue('--color-wall').trim(); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = ctx.createPattern(noise, 'repeat'); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = W / 4; x < W - 2; x += W / 4) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
    const small = W < 700, lw = Math.max(3, H * .011);
    ctx.globalAlpha = .9;
    HOUSE.forEach(([id, x, y, h, t], i) => { if (!small || i % 2 === 0) glyph(id, x, y, small ? h * .6 : h, t, INK.white, lw); });
    if (!small) WORDS.forEach(([w, x, y, h, t]) => { ctx.save(); ctx.translate(x * W, y * H); ctx.rotate(t * Math.PI / 180); ctx.font = `${h * H}px "Permanent Marker"`; ctx.textAlign = 'center'; ctx.fillStyle = INK.white; ctx.fillText(w, 0, 0); ctx.restore(); });
    ctx.globalAlpha = 1;
    marks.forEach((m) => {
      if (m.id) { glyph(m.id, m.x, m.y, .2, m.tilt, INK[m.ink], lw * 1.5); return; }
      ctx.strokeStyle = INK[m.ink]; ctx.lineWidth = lw * 1.9; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath();
      m.p.forEach(([x, y], i) => { if (!i) { ctx.moveTo(x * W, y * H); ctx.lineTo(x * W + .1, y * H); return; } const [a, b] = m.p[i - 1]; ctx.quadraticCurveTo(a * W, b * H, (a + x) / 2 * W, (b + y) / 2 * H); }); ctx.stroke();
    });
    drawDrips();
  };
  /* held still, the marker runs */
  const drawDrips = () => drips.forEach((d) => { ctx.strokeStyle = INK[d.ink]; ctx.lineCap = 'round'; ctx.lineWidth = d.w; ctx.beginPath(); ctx.moveTo(d.x * W, d.y * H); ctx.lineTo(d.x * W, d.y * H + d.len); ctx.stroke(); ctx.fillStyle = INK[d.ink]; ctx.beginPath(); ctx.arc(d.x * W, d.y * H + d.len, d.w * .72, 0, 6.3); ctx.fill(); });
  let running = false; const run = () => { let go = false; drips.forEach((d) => { if (d.len < d.to) { d.len += Math.max(.25, (d.to - d.len) * .035); go = go || d.to - d.len > .6; } }); paint(); if (go) requestAnimationFrame(run); else running = false; };
  const drip = (x, y) => { const h = Math.max(3, H * .011); drips.push({ x: x + (Math.random() - .5) * h / W, y, len: 0, to: H * (.06 + Math.random() * .16), w: h * (.55 + Math.random() * .5), ink, of: stroke }); if (drips.length > 60) drips.shift(); if (calm) { drips.at(-1).len = drips.at(-1).to; paint(); return; } if (!running) { running = true; requestAnimationFrame(run); } };
  const size = () => { const r = board.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; board.width = W * d; board.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); paint(); };
  const at = (e) => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const stampBtn = $('[data-stamp]');
  const setStamp = (on) => { stampNext = on; stampBtn.setAttribute('aria-pressed', on); };
  setStamp(false);
  board.addEventListener('pointerdown', (e) => {
    const [x, y] = at(e);
    if (stampNext) { marks.push({ id: STAMPS[stampI++ % STAMPS.length], x, y, tilt: Math.random() * 24 - 12, ink }); paint(); return; }
    board.setPointerCapture(e.pointerId); stroke = { ink, p: [[x, y]] }; marks.push(stroke); paint();
    const wet = () => { if (!stroke) return; const p = stroke.p.at(-1); if (performance.now() - still > 230) { drip(p[0], p[1]); FEEL.buzz(4); } setTimeout(wet, 260 + Math.random() * 200); }; still = performance.now(); setTimeout(wet, 260);
  });
  board.addEventListener('pointermove', (e) => { if (!stroke) return; still = performance.now(); (e.getCoalescedEvents?.() || [e]).forEach((q) => stroke.p.push(at(q))); paint(); });
  ['pointerup', 'pointercancel'].forEach((t) => board.addEventListener(t, () => { stroke = null; }));
  $$('[data-ink]').forEach((b) => b.addEventListener('click', () => { ink = b.dataset.ink; $$('[data-ink]').forEach((o) => o.setAttribute('aria-pressed', o === b)); }));
  stampBtn.addEventListener('click', () => setStamp(!stampNext));
  $('[data-undo]').addEventListener('click', () => { const m = marks.pop(); drips = drips.filter((d) => d.of !== m); paint(); });
  $('[data-clear]').addEventListener('click', () => { marks = []; drips = []; paint(); });
  $('[data-save]').addEventListener('click', () => board.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-valor-wall.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }));
  new ResizeObserver(size).observe(board);
  document.fonts?.load('40px "Permanent Marker"').then(paint).catch(() => {});
})();
