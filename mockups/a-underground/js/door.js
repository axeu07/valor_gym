/* Valor Strength, mockup A: the way in. A plate rolls the real road to the door as you scroll, lands, and the streets feel it.
   Streets come from streets.js. The loop sleeps when nothing moves; with less motion asked for, it is one still map. */
(() => {
  const map = document.getElementById('door'), cv = map?.querySelector('canvas'); if (!cv || !window.STREETS) return;
  const cx = cv.getContext('2d'), F = window.FEEL || {}, calm = !!F.calm;
  const css = getComputedStyle(document.documentElement), tok = (n) => css.getPropertyValue(n).trim();
  const BLACK = tok('--color-paper'), WHITE = tok('--color-ink'), LIME = tok('--color-accent'), BODY = tok('--font-body'), LOUD = tok('--font-display');
  const V = new Path2D('M13 0H311L608 383L464 559ZM988 0H1289L644 776L494 595Z'); // the gym's own V, 1302 x 776
  const NAMES = [['Doon University Rd', 431, 26, -89], ['New Canal Rd', -181, 90, -73.5], ['Mothorowala Rd', -262, 0, -80.5]];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // long streets get extra joints, so they bend instead of kinking
  const joints = (a, i0) => { const p = [[a[i0], a[i0 + 1]]]; for (let i = i0 + 2; i < a.length; i += 2) { const [x, y] = p[p.length - 1], n = Math.ceil(Math.hypot(a[i] - x, a[i + 1] - y) / 32); for (let k = 1; k <= n; k++) p.push([x + (a[i] - x) * k / n, y + (a[i + 1] - y) * k / n]); } return p; };
  const roads = STREETS.roads.map((r) => ({ c: r[0], p: joints(r, 1) })), way = joints(STREETS.route, 0);
  const far = [0]; way.forEach((p, i) => { if (i) far.push(far[i - 1] + Math.hypot(p[0] - way[i - 1][0], p[1] - way[i - 1][1])); }); const total = far[far.length - 1];

  let W = 0, H = 0, k = 1, ox = 0, oy = 0, R = 22, seen = [];
  let t = calm ? 1 : 0, drop = calm ? 9 : -1, hand = { x: 0, y: 0, on: 0, to: 0 }, live = false, last = 0, hit = calm;
  const size = () => {
    const r = map.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; if (!W || !H) return;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0);
    k = Math.max(H / 590, W / 2050); ox = W * 0.42; oy = H * 0.44; R = clamp(H * 0.075, 19, 30);
    const near = ([x, y]) => { const a = ox + x * k, b = oy + y * k; return a > -40 && a < W + 40 && b > -40 && b < H + 40; };
    seen = [0, 1, 2].map((c) => roads.filter((q) => q.c === c && q.p.some(near)).map((q) => q.p));
    draw();
  };
  const at = (s) => { let i = 1; while (i < far.length - 1 && far[i] < s) i++; const f = clamp((s - far[i - 1]) / (far[i] - far[i - 1] || 1)); return [i, way[i - 1][0] + (way[i][0] - way[i - 1][0]) * f, way[i - 1][1] + (way[i][1] - way[i - 1][1]) * f]; };

  // where a point of the map sits once the plate, the landing and the finger have pushed it
  let px = 0, py = 0, sink = 1, ringR = 0, ringA = 0;
  const push = (x, y, own) => {
    let X = ox + x * k, Y = oy + y * k, dx, dy, d, a;
    if (hand.on > 0.01) { dx = X - hand.x; dy = Y - hand.y; d = Math.hypot(dx, dy) || 1; a = 20 * hand.on * Math.exp(-((d / 74) ** 2)) * Math.min(1, d / 22); X += dx / d * a; Y += dy / d * a; }
    if (own) return [X, Y];
    dx = X - px; dy = Y - py; d = Math.hypot(dx, dy) || 1; a = sink * R * 0.62 * Math.exp(-((d / (R * 2.3)) ** 2)) * Math.min(1, d / R) + ringA * Math.exp(-(((d - ringR) / 34) ** 2));
    return [X + dx / d * a, Y + dy / d * a];
  };
  const trace = (list, own) => { cx.beginPath(); list.forEach((p) => p.forEach((q, i) => { const [x, y] = push(q[0], q[1], own); if (i) cx.lineTo(x, y); else cx.moveTo(x, y); })); };
  const line = (w, c, a = 1) => { cx.globalAlpha = a; cx.strokeStyle = c; cx.lineWidth = w; cx.stroke(); cx.globalAlpha = 1; };

  function draw() {
    const s = t * total, [i, mx, my] = at(s); sink = 0; ringA = 0; [px, py] = push(mx, my, true);
    // landing: up for .26 s, down by .4 s, then the ring runs out through the streets
    const up = drop < 0 || drop > 0.4 ? 0 : drop < 0.26 ? 1 - (1 - drop / 0.26) ** 3 : 1 - ((drop - 0.26) / 0.14) ** 2, after = drop - 0.4;
    sink = 1 - up; if (after > 0 && after < 1.3) { ringR = after * 520; ringA = 15 * (1 - after / 1.3) ** 2; }
    cx.clearRect(0, 0, W, H); cx.lineCap = cx.lineJoin = 'round';
    trace(seen[0]); line(1, BLACK, 0.16); trace(seen[1]); line(1.6, BLACK, 0.24); trace(seen[2]); line(5, BLACK, 0.42);
    cx.font = `600 13px ${BODY}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    NAMES.forEach(([n, x, y, a]) => { const [X, Y] = push(x, y); if (X < W * (map.offsetLeft ? 0.2 : 0.06) || X > W - 30 || Y < 50 || Y > H - 50) return; cx.save(); cx.translate(X, Y); cx.rotate(a * Math.PI / 180); cx.lineWidth = 6; cx.strokeStyle = WHITE; cx.strokeText(n, 0, 0); cx.fillStyle = BLACK; cx.fillText(n, 0, 0); cx.restore(); });
    const done = [...way.slice(0, i), [mx, my]]; trace([done], true); line(10, BLACK); line(4.5, LIME);
    // the name slides out from behind the plate once it is down
    const out = clamp(after / 0.35), e = 1 - (1 - out) ** 3;
    if (e > 0) { cx.font = `400 ${R * 1.05}px ${LOUD}`; const w = cx.measureText('VALOR').width + R * 1.7, h = R * 1.5; cx.save(); cx.beginPath(); cx.rect(px, py - h, w * e + 2, h * 2); cx.clip(); cx.fillStyle = BLACK; cx.fillRect(px + w * (e - 1), py - h / 2, w, h); cx.fillStyle = WHITE; cx.textAlign = 'left'; cx.fillText('VALOR', px + w * (e - 1) + R * 1.3, py + R * 0.06); cx.restore(); }
    // the plate: whole turns only, so the V always lands upright
    const r = R * (1 + up * 0.5), turns = Math.max(1, Math.round(total * k / (2 * Math.PI * R)));
    cx.save(); cx.globalAlpha = 0.28 * up; cx.fillStyle = BLACK; cx.beginPath(); cx.arc(px + up * 10, py + up * 16, r, 0, 7); cx.fill(); cx.globalAlpha = 1;
    cx.translate(px, py - up * R * 0.9); cx.rotate((1 - t) * turns * 2 * Math.PI); cx.scale(r / 22, r / 22);
    cx.fillStyle = LIME; cx.strokeStyle = BLACK; cx.lineWidth = 3; cx.beginPath(); cx.arc(0, 0, 20.5, 0, 7); cx.fill(); cx.stroke(); cx.lineWidth = 1; cx.beginPath(); cx.arc(0, 0, 16.5, 0, 7); cx.stroke();
    cx.scale(20 / 1302, 20 / 1302); cx.translate(-651, -360); cx.fillStyle = BLACK; cx.fill(V); cx.restore();
  }

  const goal = () => { const r = map.getBoundingClientRect(), a = innerHeight * 1.05, b = Math.max(innerHeight - r.height, innerHeight * 0.2); return clamp((a - r.top) / Math.max(80, a - b)); };
  const step = (now) => {
    const dt = clamp((now - last) / 1000, 0.001, 0.05); last = now; const want = goal(), gap = want - t;
    t = Math.abs(gap) < 0.0015 ? want : t + clamp(gap * 5, -0.95, 0.95) * dt; hand.on += (hand.to - hand.on) * (1 - Math.exp(-dt * 9)); if (Math.abs(hand.on - hand.to) < 0.004) hand.on = hand.to;
    if (t === 1 && drop < 0) drop = 0; else if (t < 0.97) { drop = -1; hit = false; }
    if (drop >= 0) drop += dt;
    if (drop > 0.4 && !hit) { hit = true; const r = map.getBoundingClientRect(); F.chalk?.(r.left + px, r.top + py + R * 0.6, 2.2, true); F.buzz?.(35); F.clank?.(0.9); }
    draw(); map.dataset.at = t.toFixed(2);
    if (t !== want || (drop >= 0 && drop < 1.8) || hand.on !== hand.to || hand.moved) { hand.moved = false; requestAnimationFrame(step); } else live = false;
  };
  const wake = () => { if (live || !inView) return; live = true; last = performance.now(); requestAnimationFrame(step); };
  let inView = false;
  new ResizeObserver(size).observe(map); document.fonts?.ready.then(() => W && draw());
  if (calm) return;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(); }, { rootMargin: '120px' }).observe(map);
  addEventListener('scroll', wake, { passive: true });
  const feel = (e) => { const r = map.getBoundingClientRect(); hand.x = e.clientX - r.left; hand.y = e.clientY - r.top; hand.to = 1; hand.moved = true; wake(); };
  const off = () => { hand.to = 0; wake(); };
  ['pointerenter', 'pointermove', 'pointerdown'].forEach((n) => map.addEventListener(n, feel, { passive: true })); ['pointerleave', 'pointercancel'].forEach((n) => map.addEventListener(n, off));
})();
