/* Valor Strength, mockup A: the feel. Section edges bend like a loaded bar, touches throw chalk, heavy things land with weight.
   Every loop here sleeps when nothing is moving, and all of it is off for people who ask for less motion. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const css = getComputedStyle(document.documentElement);
  const INK = css.getPropertyValue('--color-ink').trim(), PAPER = css.getPropertyValue('--color-paper').trim();

  /* chalk: a puff wherever a hand lands */
  const cv = document.createElement('canvas'); cv.className = 'chalk'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true; document.body.append(cv);
  const cx = cv.getContext('2d'); let dust = [], then = 0;
  const blow = (now) => {
    const k = Math.min(2.5, (now - then) / 16.7 || 1); then = now;
    cx.clearRect(0, 0, innerWidth, innerHeight); dust = dust.filter((p) => p.life > 0);
    dust.forEach((p) => {
      p.x += p.vx * k; p.y += p.vy * k; p.vx *= 0.92 ** k; p.vy = p.vy * 0.92 ** k + 0.05 * k; p.life -= p.fade * k;
      cx.globalAlpha = clamp(p.life) * p.a; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1.9 - p.life * 0.9), 0, 6.3); cx.fill();
    });
    if (dust.length) requestAnimationFrame(blow); else cv.hidden = true;
  };
  const chalk = (x, y, power = 1, dark = false) => {
    if (calm) return;
    if (cv.hidden) { const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); cv.hidden = false; then = performance.now(); requestAnimationFrame(blow); }
    for (let i = 0; i < 16 * power; i++) {
      const a = Math.random() * 6.3, s = (0.6 + Math.random() * 4.2) * Math.sqrt(power), big = Math.random() < 0.28;
      dust.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.8, r: big ? 5 + Math.random() * 9 * power : 0.8 + Math.random() * 1.8, a: big ? 0.14 : 0.8, life: 1, fade: 0.02 + Math.random() * 0.03, c: dark ? PAPER : INK });
    }
    if (dust.length > 420) dust.splice(0, dust.length - 420);
  };
  const isLight = (el) => { const s = el?.closest?.('.btn--lime,.on-light,.tick,.goal__out,.week,.sheet-d,.pass'); return !!s && !el.closest('.btn--ink,.wod,.shot,.tee'); };
  const puff = (el, power = 2) => { const r = el.getBoundingClientRect(); chalk(r.left + r.width / 2, r.top + r.height * 0.7, power, isLight(el)); };
  addEventListener('pointerdown', (e) => { if (e.isPrimary && !e.target.closest('#board,iframe')) chalk(e.clientX, e.clientY, 1, isLight(e.target)); }, { passive: true });

  /* a short buzz on phones that can */
  const buzz = (n) => { if (navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.(n); } catch (e) { /* not allowed */ } };

  /* sound: made here, no files. Off until someone turns it on */
  let ac = null, loud = false;
  const ring = (f, t, len, vol, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); return o; };
  const clank = (w = 0.5) => { // w: 0 is a small plate, 1 is the heavy one
    if (!loud || !ac) return; const t = ac.currentTime, f = 620 - w * 380;
    [1, 2.76, 5.4, 8.9].forEach((m, i) => ring(f * m, t, 0.5 / (i + 1) + w * 0.12, 0.11 / (i + 1)));
    ring(120 - w * 50, t, 0.16 + w * 0.14, 0.34).frequency.exponentialRampToValueAtTime(38, t + 0.2);
  };
  const click = () => { if (loud && ac) ring(1500, ac.currentTime, 0.03, 0.05, 'square'); };
  $('#sound')?.addEventListener('click', (e) => {
    const b = e.currentTarget; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); loud = !loud;
    b.setAttribute('aria-pressed', loud); b.textContent = loud ? 'Sound on' : 'Sound off'; clank(0.8);
  });

  /* the bar: one damped spring, pushed by the speed of the scroll */
  const bar = { x: 0, v: 0 }, subs = []; let lastY = scrollY, live = false, last = 0;
  const step = (now) => {
    const dt = clamp((now - last) / 1000, 0.004, 0.032); last = now;
    const dy = scrollY - lastY; lastY = scrollY; bar.v += clamp(dy, -120, 120) * 0.034;
    bar.v += (-180 * bar.x - 8.5 * bar.v) * dt; bar.x = clamp(bar.x + bar.v * dt, -1, 1);
    const still = Math.abs(bar.x) < 0.003 && Math.abs(bar.v) < 0.03 && !dy; if (still) bar.x = bar.v = 0;
    subs.forEach((f) => f(bar.x)); if (still) live = false; else requestAnimationFrame(step);
  };
  if (!calm) addEventListener('scroll', () => { if (!live) { live = true; last = performance.now(); lastY = lastY ?? scrollY; requestAnimationFrame(step); } }, { passive: true });
  const near = (els, pad = '20% 0px') => { const set = new Set(); const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? set.add(e.target) : set.delete(e.target))), { rootMargin: pad }); els.forEach((e) => io.observe(e)); return set; };

  if (!calm) {
    // edges between two colours whip
    const NS = 'http://www.w3.org/2000/svg', edges = new Map();
    $$('[data-whip]').forEach((el) => {
      let up = el.previousElementSibling; while (up && up.hidden) up = up.previousElementSibling;
      if (!up && el.matches('footer')) up = $('main > section:last-of-type');
      const box = document.createElement('div'), svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
      box.className = 'whip'; box.setAttribute('aria-hidden', 'true'); svg.append(p); box.append(svg); el.before(box); edges.set(box, { p, el, up });
    });
    const seen = near([...edges.keys()]);
    subs.push((x) => seen.forEach((box) => {
      const { p, el, up } = edges.get(box), b = x * Math.min(74, innerWidth * 0.07);
      if (Math.abs(b) < 0.4) { p.setAttribute('d', ''); return; }
      p.setAttribute('d', `M0 100H${innerWidth}Q${innerWidth / 2} ${100 + b * 2} 0 100Z`); p.setAttribute('fill', getComputedStyle(b > 0 ? up : el).backgroundColor);
    }));
    // big headings take the load too
    addEventListener('load', () => { const hs = near($$('main h2:not(.visually-hidden)')); subs.push((x) => hs.forEach((h) => { const s = h.firstElementChild || h; s.style.scale = x ? `1 ${1 - Math.abs(x) * 0.16}` : ''; })); });
  }

  /* letters you can lean on: they give, then push back */
  const lean = (box, { deep = 0.34, reach = 1.5 } = {}) => {
    if (calm) return; const ls = $$('[data-l]', box).map((el, i) => ({ el, i, x: 0, v: 0, to: 0, cx: 0, cy: 0, w: 1 })); let on = false, t0 = 0, hard = 1, load = 0;
    const measure = () => { const b = box.getBoundingClientRect(); ls.forEach((l) => { l.cx = l.el.offsetLeft + l.el.offsetWidth / 2; l.cy = l.el.offsetTop + l.el.offsetHeight / 2; l.w = l.el.offsetHeight * 0.5; }); return b; };
    const go = (now) => {
      const dt = clamp((now - t0) / 1000, 0.004, 0.032); t0 = now; let busy = false;
      ls.forEach((l) => { const to = l.to + load * (l.i % 3 ? 0.1 : 0.2); l.v += ((to - l.x) * 260 - 13 * l.v) * dt; l.x += l.v * dt; if (Math.abs(l.v) > 0.01 || Math.abs(to - l.x) > 0.002) busy = true; l.el.style.transform = `scaleY(${(1 - l.x).toFixed(4)})`; });
      if (busy) requestAnimationFrame(go); else on = false;
    };
    const wake = () => { if (!on) { on = true; t0 = performance.now(); requestAnimationFrame(go); } };
    const at = (e) => { const b = measure(), x = e.clientX - b.left, y = e.clientY - b.top; ls.forEach((l) => { l.to = deep * hard * clamp(1 - Math.hypot((x - l.cx) / l.w, (y - l.cy) / l.w / 1.3) / reach); }); wake(); };
    box.addEventListener('pointermove', at, { passive: true });
    box.addEventListener('pointerdown', (e) => { hard = 1.9; at(e); clank(0.4); buzz(10); }, { passive: true });
    const off = () => { hard = 1; ls.forEach((l) => { l.to = 0; }); wake(); };
    ['pointerleave', 'pointercancel', 'pointerup'].forEach((t) => box.addEventListener(t, off));
    const vis = near([box]); subs.push((x) => { if (vis.size) { load = Math.abs(x); wake(); } });
  };

  window.FEEL = { calm, chalk, puff, buzz, clank, click, onBar: (f) => { if (!calm) subs.push(f); }, lean, near };
})();
