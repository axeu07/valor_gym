/* Valor Strength, mockup A: the live parts. Every choice a visitor makes earns one letter of VALOR on their pass
   (goal, class, plan, number, day), and the pass becomes the WhatsApp booking. Content comes from js/content.js, so admin.html can change it. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const { esc, pic, still } = VALOR;
  const { puff, buzz, clank, click, onBar, lean, near } = FEEL;
  const V = 'M13 0H311L608 383L464 559ZM988 0H1289L644 776L494 595Z';
  const vmark = `<svg viewBox="0 0 1302 776" aria-hidden="true"><path d="${V}"/></svg>`;
  const clipSrc = (n) => `clips/${n}.mp4`;
  const say = (t) => { $('#say').textContent = t; };
  const wa = (t) => `https://wa.me/919634204482?text=${encodeURIComponent(t)}`;

  const GOALS = {
    muscle: { name: 'Build muscle', start: 'Strength training and progressive overload', why: 'Lift, eat, sleep, then lift slightly more.', week: [0, 3, 3, 0, 3, 2, 0] },
    lean: { name: 'Lose fat', start: 'Full-body lifting and short, hard conditioning', why: 'Keep the muscle, lose what’s sitting on it.', week: [0, 2, 3, 2, 3, 0, 3] },
    strong: { name: 'Get strong', start: 'Squat, bench and deadlift, a little heavier each week', why: 'Three lifts. Honest numbers. Long rests.', week: [0, 3, 0, 3, 0, 3, 0] },
    fit: { name: 'Get fit', start: 'Two lifting days, one engine day, one easy day', why: 'Climb the stairs and still finish the sentence.', week: [0, 2, 0, 3, 2, 0, 1] },
  };
  const PROGRAMMES = [
    { name: 'Strength training', level: 'Starts with an empty bar', goal: 'strong', line: 'Squat, press, pull. Add a little every week.', clip: 'squat-back', steps: ['Warm up with the bar', 'One main lift, five heavy sets', 'Two back-up lifts', 'Write the numbers down'] },
    { name: 'Body transformation', level: 'Starts with a check-in', goal: 'muscle', line: 'Lifting, food and patience, tracked honestly.', clip: 'grip', steps: ['Check in with your coach', 'Machines, slow and controlled', 'A finisher you will dislike', 'Plan the next meal'] },
    { name: 'Functional training', level: 'Starts at walking pace', goal: 'fit', line: 'Sleds, carries, throws. Fitness you can use.', clip: 'jerk', steps: ['Move every joint', 'Sled, carry, lunge', 'Overhead against the clock', 'Walk it off'] },
    { name: 'Personal training', level: 'Starts where you are', goal: 'strong', line: 'One coach, one plan, your name on it.', clip: 'chalk', steps: ['Talk through the week', 'Coach picks the lifts', 'Every rep watched', 'One thing to fix by next time'] },
    { name: 'Cardio and conditioning', level: 'Starts at your heart rate', goal: 'lean', line: 'Short, hard, and over before you argue.', clip: 'stairs', steps: ['Five easy minutes', 'Stairs, work then rest', 'One last push', 'Breathe until you can talk'] },
  ];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* one scroll loop for everything that follows the page */
  const followers = []; let queued = false;
  const tickScroll = () => { queued = false; followers.forEach((f) => f()); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(tickScroll); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  const follow = (f) => { followers.push(f); f(); };
  const watch = (els, fn, threshold = 0.35, once = true) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (once && !e.isIntersecting) return; fn(e.target, e.isIntersecting); if (once) io.unobserve(e.target); }), { threshold });
    els.forEach((e) => e && io.observe(e)); return io;
  };
  const playable = (v, on) => { if (calm) return; if (on) { if (v.dataset.src && !v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); };

  /* ---------- the pass ---------- */
  const NAMES = { goal: 'Goal', slot: 'Class', plan: 'Plan', num: 'Number', day: 'First visit' }, WORD = 'VALOR';
  let pass = {}; try { pass = JSON.parse(sessionStorage.getItem('valor-a-pass')) || {}; } catch (e) { /* storage blocked */ }
  let who = { name: '', phone: '', time: 'Morning' };
  const label = (k) => (k === 'goal' ? GOALS[pass.goal]?.name : pass[k]?.label);
  const drawPass = () => {
    const keys = Object.keys(NAMES), n = keys.filter((k) => pass[k]).length;
    $('#dock-n').textContent = n ? `${n}/5` : '';
    $('#pass').setAttribute('aria-label', `Your pass, ${n} of 5 letters earned. Go to booking`);
    $('.pass__h').innerHTML = keys.map((k, i) => `<i class="${pass[k] ? 'is-on' : ''}">${WORD[i]}</i>`).join('');
    $('#t-count').textContent = `${n} of 5 letters earned`;
    $('#t-punch').innerHTML = keys.map((k, i) => `<i class="${pass[k] ? 'is-on' : ''}">${WORD[i]}</i>`).join('');
    const where = { goal: '#goal', slot: '#timetable', plan: '#membership', num: '#first', day: '#dates' };
    $('#t-rows').innerHTML = keys.map((k) => `<div><dt>${NAMES[k]}</dt><dd>${pass[k] ? `${esc(label(k))}${k === 'day' ? `, ${esc(who.time.toLowerCase())}` : ''} <button type="button" data-drop="${k}" aria-label="Remove ${NAMES[k].toLowerCase()}">Remove</button>` : `<a href="${where[k]}">Pick one</a>`}</dd></div>`).join('');
    $('#t-name').textContent = who.name.trim() || 'Your name';
    $('#tick').classList.toggle('is-full', n === 5 && !!who.name.trim());
  };
  const punch = (k, v, quiet) => {
    if (v) pass[k] = v; else delete pass[k];
    try { sessionStorage.setItem('valor-a-pass', JSON.stringify(pass)); } catch (e) { /* storage blocked */ }
    drawPass(); dispatchEvent(new CustomEvent('valor:pass', { detail: { key: k, pass } }));
    if (quiet) return; if (v) { buzz([12, 40, 18]); clank(0.7); }
    say(v ? `${NAMES[k]} added to your pass: ${label(k)}` : `${NAMES[k]} removed from your pass`);
    if (v && !calm) $('#pass').animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-6deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    if (v && !calm) { const i = Object.keys(NAMES).indexOf(k); [$('.pass__h i')[i], $('#t-punch i')[i]].forEach((l) => l?.animate([{ transform: 'translateY(-120%) scaleY(1.5)' }, { transform: 'scaleY(.7)', offset: 0.6 }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.7,0,.84,0)' })); }
  };
  $('#t-rows').addEventListener('click', (e) => { const b = e.target.closest('[data-drop]'); if (b) punch(b.dataset.drop, null); });
  addEventListener('valor:form', (e) => { who = { ...who, ...e.detail }; drawPass(); });
  window.VALOR_PASS = {
    get goal() { return pass.goal; }, setGoal: (g) => setGoal(g, true), GOALS,
    send() {
      const bits = Object.keys(NAMES).filter((k) => pass[k]).map((k) => `${NAMES[k]}: ${label(k)}${k === 'day' ? `, ${who.time.toLowerCase()}` : ''}`);
      const text = [`Hi Valor! I'm ${who.name.trim()}. I'd like to book my first visit and pre-book as one of the first 100 members.`, ...bits, who.phone.trim() && `Phone: ${who.phone.trim()}`, 'Can you confirm the slot, the price and the opening time?'].filter(Boolean).join('\n');
      VALOR.setLeads([{ id: Date.now(), at: new Date().toISOString(), name: who.name.trim(), phone: who.phone.trim(), bits, status: 'New' }, ...VALOR.leads()].slice(0, 50));
      window.open(wa(text), '_blank', 'noopener');
    },
  };
  const busyAt = new Set([$('#hero')]); const showPass = () => $('#pass').classList.toggle('is-away', busyAt.size > 0 || !Object.keys(pass).length); // out of the way of the hero and the booking
  watch([$('#hero'), $('#join')], (el, on) => { if (on) busyAt.add(el); else busyAt.delete(el); showPass(); }, 0.06, false); addEventListener('valor:pass', showPass); showPass();

  /* ---------- hero ---------- */
  const hero = $('#hero'), solid = $('.hero__word--solid'), kw = $('.hero__knock .hero__word'), knock = $('.hero__knock');
  const lifter = $('.hero__lifter'), stage = $('.hero__stage'), reel = $$('.hero__reel video');
  const heroOn = !calm; document.documentElement.classList.toggle('hero-live', heroOn);
  let S = 14, mx = 0, my = 0, heroP = 0;
  const measure = () => {
    kw.style.transform = 'none';
    const L = kw.children[2], r = L.getBoundingClientRect(), k = knock.getBoundingClientRect();
    const x = r.left - k.left + r.width * 0.32, y = r.top - k.top + r.height * 0.5, stem = r.width * 0.36;
    S = 2.3 * Math.max(x, k.width - x) / stem; const w = kw.getBoundingClientRect();
    kw.style.transformOrigin = `${x - (w.left - k.left)}px ${y - (w.top - k.top)}px`;
  };
  const drawHero = () => {
    if (!heroOn) return;
    const r = hero.getBoundingClientRect(); if (r.bottom < -50) return;
    const p = heroP = clamp(-r.top / Math.max(1, hero.offsetHeight - innerHeight));
    const z = seg(p, 0.08, 0.7), sway = 1 - seg(p, 0, 0.1);
    solid.style.opacity = 1 - seg(p, 0.01, 0.12);
    solid.style.transform = `translate3d(${mx * -12 * sway}px,${my * -8 * sway}px,0)`;
    kw.style.transform = `translate3d(${mx * -12 * sway}px,${my * -8 * sway}px,0) scale(${Math.exp(Math.log(S) * z * z)})`;
    knock.style.visibility = z >= 1 ? 'hidden' : 'visible';
    lifter.style.transform = `translate3d(calc(-52% + ${mx * 16 * sway}px),calc(${my * 8 * sway}px + ${seg(p, 0.04, 0.32) * 80}%),0)`;
    lifter.style.opacity = 1 - seg(p, 0.1, 0.26);
    stage.style.setProperty('--fade', 1 - seg(p, 0, 0.12));
    stage.classList.toggle('is-past', p > 0.12);
    hero.classList.toggle('is-open', p > 0.66);
  };
  if (!heroOn) hero.append($('#soon')); // with less motion the clock simply follows the hero
  if (heroOn) {
    document.fonts?.ready.then(() => { measure(); drawHero(); }); addEventListener('resize', () => { measure(); drawHero(); });
    follow(drawHero);
    if (mouse) hero.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; ask(); }, { passive: true });
    const boot = () => watch([hero], (_, on) => reel.forEach((v) => { if (v.offsetParent !== null || getComputedStyle(v).display !== 'none') playable(v, on); }), 0, false);
    if (document.readyState === 'complete') setTimeout(boot, 300); else addEventListener('load', () => setTimeout(boot, 300));
    // letters open onto the footage: under the mouse, or one at a time when nobody is pointing
    const letters = $$('span', solid);
    letters.forEach((l) => { l.addEventListener('pointerenter', () => l.classList.add('is-clear')); l.addEventListener('pointerleave', () => l.classList.remove('is-clear')); l.addEventListener('pointerdown', () => { l.classList.add('is-clear'); buzz(12); clank(0.6); setTimeout(() => l.classList.remove('is-clear'), 1600); }); });
    let i = 0; setInterval(() => {
      if (document.hidden || heroP > 0.02 || solid.matches(':hover') || reel[1].readyState < 2) return;
      const l = letters[[1, 4, 0, 3, 2][i++ % 5]]; l.classList.add('is-clear'); setTimeout(() => l.classList.remove('is-clear'), 1500);
    }, 2600);
  }

  /* nav: clear over the hero, solid after it */
  const nav = $('.nav'); follow(() => nav.classList.toggle('is-solid', hero.getBoundingClientRect().bottom < 90 || (!heroOn && scrollY > 40)));
  const fill = $('.nav__logo svg'); follow(() => { fill.style.clipPath = `inset(${100 - 100 * clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))}% 0 0 0)`; }); // the V fills as you go


  /* ticker: speed and lean come from how fast you scroll */
  const track = $('.ticker__track'), stop = $('.ticker__stop'); let paused = calm, tx = 0, vel = 0, lastY = scrollY, half = 1;
  VALOR.on((d) => {
    const run = d.ticker.filter(Boolean).map((w) => `<span>${esc(w)}</span>${vmark}`).join('');
    track.innerHTML = `<div>${run.repeat(5)}</div><div>${run.repeat(5)}</div>`; half = track.scrollWidth / 2 || 1;
  });
  document.fonts?.ready.then(() => { half = track.scrollWidth / 2; });
  addEventListener('scroll', () => { vel = clamp(vel + (scrollY - lastY) * 0.12, -40, 40); lastY = scrollY; }, { passive: true });
  let tug = null; track.addEventListener('pointerdown', (e) => { tug = e.clientX; track.setPointerCapture(e.pointerId); });
  track.addEventListener('pointermove', (e) => { if (tug === null) return; vel = clamp(-(e.clientX - tug) * 0.9, -46, 46); tug = e.clientX; });
  ['pointerup', 'pointercancel'].forEach((t) => track.addEventListener(t, () => { tug = null; }));
  stop.addEventListener('click', () => { paused = !paused; stop.setAttribute('aria-pressed', paused); stop.textContent = paused ? 'Play' : 'Pause'; });
  if (calm) { stop.setAttribute('aria-pressed', 'true'); stop.textContent = 'Play'; }
  let tickOn = false; const roll = () => {
    if (!tickOn) return;
    if (!paused) { vel *= 0.92; tx -= 1.1 + vel; tx = ((tx % half) - half) % half; track.style.transform = `translate3d(${tx}px,0,0) skewX(${clamp(-vel * 0.6, -14, 14)}deg)`; }
    requestAnimationFrame(roll);
  };
  watch([$('.ticker')], (_, on) => { if (on && !tickOn) { tickOn = true; roll(); } else if (!on) tickOn = false; }, 0, false);

  /* the name builds itself: STRENGTH presses VALOR overhead, one uneven, shaking, honest rep */
  const press = $('#word'), rig = $('.press__rig'), topL = $$('.press__top span'), baseL = $$('.press__base span').map((el, i) => ({ el, x: calm ? 1 : 0.1, v: 0, push: 0, lag: [0, 0.03, 0.06, 0.02, 0.07, 0.01, 0.05, 0.02][i] }));
  let capB = 1, tall = 1, pressOn = false, pressT = 0, locked = false, lean8 = 0;
  const sizePress = () => {
    const pin = $('.press__pin'), t = $('.press__top'), b = $('.press__base'); rig.style.width = '';
    t.style.fontSize = b.style.fontSize = '100px'; const wt = t.scrollWidth, wb = b.scrollWidth, ht = topL[0].offsetHeight, hb = baseL[0].el.offsetHeight;
    const room = pin.clientHeight - $('.press__txt').offsetHeight - (innerWidth < 700 ? 150 : 128), W = Math.min(pin.clientWidth - 2 * parseFloat(getComputedStyle(pin).paddingLeft), room / (ht / wt + hb / wb + 0.02));
    // on a tall phone the letters are stretched to fill the screen, like a poster
    const k = Math.min(1.9, room / (W * (ht / wt + hb / wb + 0.02))); rig.style.setProperty('--tall', k); rig.style.width = `${W}px`;
    t.style.fontSize = `${100 * W / wt}px`; b.style.fontSize = `${100 * W / wb}px`; tall = k; capB = hb * W / wb; rig.style.height = `${(ht * W / wt + capB + W * 0.02) * k}px`;
  };
  const drawPress = (shake = 0) => {
    const h = (u) => { const f = clamp(u, 0, 0.9999) * 7, i = Math.floor(f), k = f - i; return baseL[i].x * (1 - k) + baseL[i + 1].x * k; };
    baseL.forEach((l) => { l.el.style.transform = `translateX(${shake * (Math.random() - 0.5) * 2}px) scaleY(${Math.max(0, l.x).toFixed(4)})`; });
    topL.forEach((el, i) => { const u = (i + 0.5) / 5, a = h(u - 0.09), b = h(u + 0.09), r = Math.atan2((a - b) * capB, rig.clientWidth * 0.18) * 57.3; el.style.transform = `translate(${shake * (Math.random() - 0.5)}px,${-h(u) * (capB + rig.clientWidth * 0.02)}px) rotate(${clamp(r, -9, 9).toFixed(2)}deg)`; });
  };
  const pressP = () => { const r = press.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  const lifting = (now) => {
    const dt = clamp((now - pressT) / 1000, 0.004, 0.032); pressT = now; const p = pressP(); let busy = false;
    baseL.forEach((l) => {
      const t = seg(p, 0.08 + l.lag, 0.66 + l.lag), to = (0.1 + 0.9 * (t + 0.72 * Math.sin(6.2832 * t) / 6.2832)) * (1 - l.push) - lean8 * 0.05;
      l.v += ((to - l.x) * 210 - 17 * l.v) * dt; l.x += l.v * dt; if (Math.abs(l.v) > 0.004 || Math.abs(to - l.x) > 0.001) busy = true;
    });
    const mid = baseL.reduce((a, l) => a + l.x, 0) / 8, strain = p > 0.1 && p < 0.72 ? Math.sin(Math.PI * clamp(mid)) * Math.min(5, innerWidth / 260) : 0;
    drawPress(strain); const up = p > 0.75;
    if (up !== locked) { locked = up; press.classList.toggle('is-locked', up); if (up) { buzz([20, 30, 40]); clank(1); puff($('.press__base'), 5); baseL.forEach((l) => { l.v -= 1.6; }); busy = true; } }
    if (busy || strain) requestAnimationFrame(lifting); else pressOn = false;
  };
  const wakePress = () => { if (!pressOn) { pressOn = true; pressT = performance.now(); requestAnimationFrame(lifting); } };
  document.fonts?.ready.then(() => { sizePress(); drawPress(); if (!calm) wakePress(); }); addEventListener('resize', () => { sizePress(); drawPress(); });
  if (calm) press.classList.add('is-locked');
  else {
    press.classList.add('is-live'); let pressSeen = false; watch([press], (_, on) => { pressSeen = on; wakePress(); }, 0, false);
    follow(() => { if (pressSeen) wakePress(); }); onBar((x) => { lean8 = Math.abs(x); });
    const push = (e, hard) => { const r = rig.getBoundingClientRect(), u = (e.clientX - r.left) / r.width * 8 - 0.5; baseL.forEach((l, i) => { l.push = locked ? hard * clamp(1 - Math.abs(i - u) / 1.8) : 0; }); wakePress(); };
    rig.addEventListener('pointermove', (e) => push(e, e.buttons ? 0.4 : 0.2), { passive: true }); rig.addEventListener('pointerdown', (e) => { push(e, 0.4); if (locked) { clank(0.6); buzz(14); } }, { passive: true });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach((t) => rig.addEventListener(t, () => { baseL.forEach((l) => { l.push = 0; }); wakePress(); }));
  }

  /* pick it up: hold the bar to lift it. The clip runs at the speed of your grip */
  {
    const vid = $('[data-rep]'), hold = $('#hold'), rep = $('#rep'), kgOut = $('#kg'), sayRep = $('#rep-say'), meter = $('i', hold), txt = $('span', hold), screen = $('.rep__screen');
    const TOP = 1.0, DROP = 1.42, END = 2.02; let plate = 10, pos = 0, state = 'floor', grip = false, run = false, t0 = 0, clock2 = 0, best = 0;
    const total = () => 20 + plate * 2;
    addEventListener('valor:plate', (e) => { if (state !== 'floor') return; plate = e.detail; kgOut.innerHTML = `${total()} <small>kg on the bar</small>`; });
    watch([rep], async () => { try { const b = await (await fetch(vid.dataset.rep)).blob(); vid.src = URL.createObjectURL(b); } catch (e) { vid.src = vid.dataset.rep; } vid.load(); }, 0, true);
    const seek = (t) => { if (!vid.seeking && vid.readyState > 1) vid.currentTime = t; };
    const jolt = (n) => { if (!calm) screen.animate([{ transform: 'none' }, { transform: `translateY(${n}px)` }, { transform: `translateY(${-n * 0.4}px)` }, { transform: 'none' }], { duration: 260 }); };
    const word = (a, b) => { txt.textContent = a; if (b) sayRep.textContent = b; };
    const land = () => { state = 'floor'; pos = 0; seek(0); clank(plate / 25); buzz([30, 20, 20]); jolt(4 + plate * 0.4); puff(hold, 1 + plate / 9); rep.classList.remove('is-up', 'is-good'); meter.style.transform = 'scaleX(0)'; };
    const beat = (now) => {
      const dt = clamp((now - t0) / 1000, 0.004, 0.05); t0 = now;
      if (state === 'up') {
        if (grip) pos += dt / (0.75 + total() * 0.024) * (1 - 0.62 * Math.exp(-(((pos - 0.46) / 0.15) ** 2))); else pos -= dt * 2.6;
        const s = grip && !calm ? Math.sin(Math.PI * clamp(pos)) * total() / 34 : 0; vid.style.transform = `translate(${(Math.random() - 0.5) * s}px,${(Math.random() - 0.5) * s}px)`;
        if (pos <= 0) { land(); word('Hold to lift', 'It came down. Hold on longer.'); }
        else if (pos >= 1) { pos = 1; state = 'top'; clock2 = TOP; vid.style.transform = ''; best = Math.max(best, total()); rep.classList.add('is-good'); clank(0.9); buzz([20, 40, 60]); puff(kgOut, 4); word('Got it. Let go', `${total()} kg overhead.${best > total() ? ` Your best is ${best}.` : plate < 25 ? ' Now add a plate.' : ' That’s everything on the pin.'}`); }
        meter.style.transform = `scaleX(${clamp(pos)})`; seek(clamp(pos) * TOP);
      } else if (state === 'top') { clock2 = Math.min(DROP, clock2 + dt * 0.35); seek(clock2); if (!grip && clock2 > TOP + 0.14) state = 'down'; }
      else if (state === 'down') { clock2 += dt; seek(Math.min(END, clock2)); meter.style.transform = `scaleX(${clamp(1 - (clock2 - DROP) / 0.6)})`; if (clock2 >= END) { land(); word('Go again'); } }
      if (state !== 'floor') requestAnimationFrame(beat); else run = false;
    };
    const take = () => { if (grip) return; grip = true; hold.classList.add('is-held'); if (state === 'floor') { state = 'up'; rep.classList.add('is-up'); txt.textContent = 'Keep holding'; buzz(16); } if (!run) { run = true; t0 = performance.now(); requestAnimationFrame(beat); } };
    const drop = () => { grip = false; hold.classList.remove('is-held'); };
    [hold, screen].forEach((el) => { el.addEventListener('pointerdown', (e) => { if (e.button) return; el.setPointerCapture(e.pointerId); take(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.addEventListener(t, drop)); el.addEventListener('contextmenu', (e) => e.preventDefault()); });
    hold.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); take(); } }); hold.addEventListener('keyup', drop); hold.addEventListener('blur', drop);
  }

  /* headings rise once */
  if (!calm) { const hs = $$('main h2:not(.visually-hidden)'); hs.forEach((h) => { const s = document.createElement('span'); s.className = 'rise__in'; s.append(...h.childNodes); h.append(s); h.classList.add('rise'); }); watch(hs, (h) => h.classList.add('is-up'), 0.15); }

  /* ---------- countdown and numbers ---------- */
  const clock = $('#clock'); let clockTimer;
  const DIG = '<i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i>';
  VALOR.on((d) => {
    clearInterval(clockTimer); $('#soon').classList.remove('is-open');
    $$('[data-c]').forEach((el) => { el.textContent = el.dataset.c.split('.').reduce((o, k) => o?.[k], d) ?? ''; });
    const at = Date.parse(`${d.event.date}T00:00:00+05:30`); let shown = '';
    clock.innerHTML = ['days', 'hours', 'minutes', 'seconds'].map((u) => `<div class="clock__u"><div class="clock__d" aria-hidden="true"><span>${DIG}</span><span>${DIG}</span></div><p>${u}</p></div>`).join('');
    const cols = $$('.clock__d span', clock);
    const go = () => {
      const s = Math.floor((at - Date.now()) / 1000);
      if (!(s > 0)) { clearInterval(clockTimer); $('#soon').classList.add('is-open'); $('#soon h2').textContent = 'The wait is over'; clock.innerHTML = '<p class="clock__now">The work begins now</p>'; clock.setAttribute('aria-label', 'Open now'); return; }
      const t = [s / 86400, (s / 3600) % 24, (s / 60) % 60, s % 60].map((n) => String(Math.min(99, Math.floor(n))).padStart(2, '0')).join('');
      [...t].forEach((c, i) => { if (c !== shown[i]) cols[i].style.transform = `translateY(${-c * 10}%)`; }); shown = t;
      clock.setAttribute('aria-label', `${+t.slice(0, 2)} days and ${+t.slice(2, 4)} hours to go`);
    };
    go(); clockTimer = setInterval(go, 1000);
    const st = $('#stats');
    st.innerHTML = d.stats.filter((s) => String(s.n).trim()).map((s) => `<li><b data-n="${esc(s.n)}">${esc(s.n)}</b>${s.unit ? `<small>${esc(s.unit)}</small>` : ''}<span>${esc(s.label)}</span></li>`).join('');
    st.hidden = !st.children.length; // coaches, equipment and members appear once the gym enters them
    if (!calm) watch($$('b', st), (b) => {
      const n = parseFloat(b.dataset.n); if (!Number.isFinite(n)) return; const t0 = performance.now(), D = 1100;
      const f = (t) => { const k = clamp((t - t0) / D); b.textContent = Math.round(n * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(f); else b.textContent = b.dataset.n; }; requestAnimationFrame(f);
    }, 0.6);
  });

  /* ---------- programmes ---------- */
  const pans = $('#pans'), dlg = $('#prog-d');
  pans.innerHTML = PROGRAMMES.map((p, i) => `
    <li class="pan${i ? '' : ' is-on'}" data-i="${i}" data-cursor="Open">
      <img src="clips/${p.clip}.jpg" alt="" loading="lazy" width="720" height="1000"><video muted loop playsinline preload="none" data-src="${clipSrc(p.clip)}" aria-hidden="true"></video>
      <button class="pan__hit" type="button" aria-expanded="${!i}" aria-controls="pan-${i}"><span>${p.name}</span></button>
      <span class="pan__n" aria-hidden="true">0${i + 1}</span>
      <div class="pan__body" id="pan-${i}"><h3>${p.name}</h3><p>${p.line}</p><p class="pan__lvl">${p.level}</p><button type="button" class="btn btn--line" data-look="${i}">Look inside</button></div>
    </li>`).join('');
  const panels = $$('.pan', pans), wide = matchMedia('(min-width: 64.01rem)');
  let openI = 0; const openPan = (i) => { if (i !== openI) { openI = i; click(); buzz(6); } showPan(i); };
  const showPan = (i) => panels.forEach((p, k) => { const on = k === i; p.classList.toggle('is-on', on); $('.pan__hit', p).setAttribute('aria-expanded', on); playable($('video', p), on && pansSeen); });
  let pansSeen = false, wait;
  watch([pans], (_, on) => { pansSeen = on; panels.forEach((p) => playable($('video', p), on && p.classList.contains('is-on'))); }, 0.2, false);
  panels.forEach((p, i) => {
    $('.pan__hit', p).addEventListener('click', () => openPan(i));
    if (mouse) { p.addEventListener('pointerenter', () => { if (wide.matches) wait = setTimeout(() => openPan(i), 90); }); p.addEventListener('pointerleave', () => clearTimeout(wait)); }
  });
  // on a phone the cards swipe, and the one in the middle plays
  let swipeT; pans.addEventListener('scroll', () => { clearTimeout(swipeT); swipeT = setTimeout(() => { if (wide.matches) return; const c = pans.scrollLeft + pans.clientWidth / 2; let b = 0, bd = 1e9; panels.forEach((p, i) => { const d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - c); if (d < bd) { bd = d; b = i; } }); openPan(b); }, 90); }, { passive: true });
  const shut = (d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-shut]')) d.close(); });
  shut(dlg); shut($('#light')); dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
  const look = (i) => {
    const p = PROGRAMMES[i];
    dlg.innerHTML = `<div class="sheet-d__pic"><video muted loop playsinline ${calm ? '' : 'autoplay'} poster="clips/${p.clip}.jpg" src="${clipSrc(p.clip)}" aria-hidden="true"></video></div>
      <div class="sheet-d__txt"><h2 id="prog-t">${p.name}</h2><p>${p.line}</p><h3>Inside a session <span class="tag">Example</span></h3><ol>${p.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      <div class="sheet-d__act"><button type="button" class="btn btn--ink" data-goal="${p.goal}">Put it on my pass</button><button type="button" class="btn btn--line" data-shut>Close</button></div></div>`;
    dlg.showModal();
  };
  pans.addEventListener('click', (e) => { const b = e.target.closest('[data-look]'); if (b) look(+b.dataset.look); });
  dlg.addEventListener('click', (e) => { const b = e.target.closest('[data-goal]'); if (!b) return; setGoal(b.dataset.goal, true); b.textContent = 'On your pass'; b.disabled = true; setTimeout(() => dlg.open && dlg.close(), 700); });

  /* ---------- the walk: an endless strip you drag ---------- */
  const walk = $('#walk'), strip = $('.walk__track'), light = $('#light');
  let shots = [], loop = 1, wx = 0, wv = 0, drag = null, moved = 0, walkOn = false, over = false, glide = 0;
  VALOR.on((d) => {
    shots = d.gallery.filter((g) => g.on);
    const one = (dup) => shots.map((g, i) => `<li class="shot" style="--r:${g.w / g.h}"${dup ? ' aria-hidden="true"' : ''}><button type="button" data-shot="${i}"${dup ? ' tabindex="-1"' : ''}>${g.clip ? `<video muted loop playsinline preload="none" poster="${still(g)}" data-src="${clipSrc(g.src)}" aria-hidden="true"></video>` : `<img src="${pic(g.src)}" alt="" loading="lazy" draggable="false">`}<span>${esc(g.cap)}</span></button></li>`).join('');
    strip.innerHTML = one(false) + one(true) + one(true);
    requestAnimationFrame(() => { loop = strip.scrollWidth / 3 || 1; });
    watch($$('video', strip), (v, on) => playable(v, on), 0.4, false);
  });
  addEventListener('resize', () => { loop = strip.scrollWidth / 3 || 1; });
  const place = () => { wx = ((wx % loop) - loop) % loop; strip.style.transform = `translate3d(${wx}px,0,0) skewX(${clamp(-(wv || 0) * 0.32, -7, 7)}deg)`; };
  const stroll = () => {
    if (!walkOn) return;
    if (!drag) { if (Math.abs(glide) > 0.5) { const s = glide * 0.12; glide -= s; wx += s; } wx += wv; wv *= 0.95; if (!calm && !over && Math.abs(wv) < 0.4) wx -= 0.6; }
    place(); requestAnimationFrame(stroll);
  };
  watch([walk], (_, on) => { if (on && !walkOn) { walkOn = true; stroll(); } else if (!on) walkOn = false; }, 0, false);
  walk.addEventListener('pointerenter', () => { over = mouse; }); walk.addEventListener('pointerleave', () => { over = false; });
  walk.addEventListener('focusin', (e) => { over = true; const b = e.target.closest('.shot'); if (b && b.matches(':has(:focus-visible)')) { walk.scrollLeft = 0; wx = -b.offsetLeft + 40; wv = glide = 0; } }); walk.addEventListener('focusout', () => { over = false; });
  walk.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, t: e.timeStamp }; moved = 0; wv = glide = 0; });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x; moved += Math.abs(dx); wx += dx;
    if (moved > 6 && !walk.hasPointerCapture(drag.id)) { walk.setPointerCapture(drag.id); walk.classList.add('is-drag'); }
    wv = dx * 16 / Math.max(8, e.timeStamp - drag.t); drag.x = e.clientX; drag.t = e.timeStamp;
  }, { passive: true });
  const letGo = () => { drag = null; walk.classList.remove('is-drag'); }; addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  $$('[data-walk]').forEach((b) => b.addEventListener('click', () => { glide -= b.dataset.walk * Math.min(520, innerWidth * 0.8); }));
  let at = 0; const showShot = (i) => {
    at = (i + shots.length) % shots.length; const g = shots[at];
    light.innerHTML = `<figure>${g.clip ? `<video muted loop playsinline controls ${calm ? '' : 'autoplay'} poster="${still(g)}" src="${clipSrc(g.src)}" aria-label="${esc(g.cap)}"></video>` : `<img src="${pic(g.src)}" alt="${esc(g.cap)}">`}<figcaption>${esc(g.cap)}</figcaption></figure><div class="light__nav"><button type="button" class="btn btn--line" data-go="-1">Back</button><button type="button" class="btn btn--line" data-go="1">Next</button><button type="button" class="btn btn--lime" data-shut>Close</button></div>`;
  };
  walk.addEventListener('click', (e) => { const b = e.target.closest('[data-shot]'); if (!b || moved > 6) return; showShot(+b.dataset.shot); light.showModal(); });
  light.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { showShot(at + +b.dataset.go); $(`[data-go="${b.dataset.go}"]`, light).focus(); } });
  light.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') showShot(at + 1); if (e.key === 'ArrowLeft') showShot(at - 1); });
  light.addEventListener('close', () => { light.innerHTML = ''; });

  /* each zone moves the way its kit does */
  const ZONE = {
    sled: [[{ transform: 'none' }, { transform: 'translateX(-10px) skewX(6deg)', offset: 0.18 }, { transform: 'translateX(54px) skewX(-12deg)', offset: 0.6 }, { transform: 'none' }], 1100],
    drop: [[{ transform: 'none' }, { transform: 'translateY(-46%)', offset: 0.45, easing: 'cubic-bezier(.7,0,.84,0)' }, { transform: 'translateY(0) scaleY(.8)', offset: 0.66 }, { transform: 'translateY(-9%)', offset: 0.8 }, { transform: 'none' }], 1000],
    lever: [[{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: 0.4 }, { transform: 'rotate(2deg)', offset: 0.75 }, { transform: 'none' }], 1000],
    pin: [[{ transform: 'none' }, { transform: 'translateY(-12%)', offset: 0.2 }, { transform: 'translateY(-12%)', offset: 0.3 }, { transform: 'translateY(-26%)', offset: 0.45 }, { transform: 'translateY(-26%)', offset: 0.55 }, { transform: 'translateY(-40%)', offset: 0.7 }, { transform: 'none' }], 1200],
    run: [[0, 9, -9, 9, -9, 6, 0].map((n) => ({ transform: `skewX(${n}deg) translateX(${n * 0.8}px)` })), 900],
  };
  const zoneGo = (li) => { const s = li.firstElementChild; if (calm || s.getAnimations().length) return; const [k, d] = ZONE[li.dataset.z]; s.animate(k, { duration: d, easing: 'cubic-bezier(.65,0,.35,1)' }); if (li.dataset.z === 'drop') setTimeout(() => clank(0.9), d * 0.64); };
  $$('#zones li').forEach((li) => { li.addEventListener('pointerenter', () => zoneGo(li)); li.addEventListener('pointerdown', () => zoneGo(li)); });
  watch([$('#zones')], () => $$('#zones li').forEach((li, i) => setTimeout(() => zoneGo(li), 160 * i)), 0.5);

  /* ---------- goal finder ---------- */
  const goals = $('#goals'), out = $('#goal-out'); let goal = pass.goal || 'muscle';
  goals.innerHTML = Object.entries(GOALS).map(([id, g]) => `<label><input type="radio" name="goal" value="${id}"><span>${g.name}</span></label>`).join('');
  const drawGoal = () => {
    const g = GOALS[goal], n = g.week.filter(Boolean).length;
    out.innerHTML = `<p class="goal__why">${g.why}</p><h3>Start with ${g.start.charAt(0).toLowerCase()}${g.start.slice(1)}</h3>
      <div class="wk" role="img" aria-label="Example week: ${n} training days">${[1, 2, 3, 4, 5, 6, 0].map((d, i) => `<span style="--h:${g.week[d]};--i:${i}"><i></i>${DAYS[d].slice(0, 3)}</span>`).join('')}</div>
      <p class="small">${n} training days, as an example. A coach goes over it with you first.</p>
      <button type="button" class="btn btn--big ${pass.goal === goal ? 'btn--line' : 'btn--ink'}" data-take>${pass.goal === goal ? 'On your pass' : 'Put it on my pass'}</button>`;
  };
  function setGoal(id, take) {
    if (!GOALS[id]) return; goal = id; if (take) punch('goal', id);
    const r = $(`input[value="${id}"]`, goals); if (r) r.checked = true;
    drawGoal(); drawDeck(true); drawSlots();
  }
  goals.addEventListener('change', (e) => { setGoal(e.target.value); clank(0.3); buzz(8); });
  out.addEventListener('click', (e) => { if (e.target.closest('[data-take]')) { setGoal(goal, true); $('[data-take]', out).focus(); } });

  /* ---------- the day's workout: sets fill the name, each one starts a rest ---------- */
  const wod = $('#wod'), RESTS = 60; let sets = {}, restEnd = 0, restT;
  const drawRest = () => {
    const box = $('.rest', wod); if (!box) return; const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000)); box.classList.toggle('is-on', left > 0);
    if (left) { $('b', box).textContent = left; $('circle + circle', box).style.strokeDashoffset = 100 - (100 * left) / RESTS; if (left <= 3) click(); }
    else if (restT) { clearInterval(restT); restT = 0; if (Date.now() - restEnd < 1500) { buzz([40, 60, 40]); clank(0.6); say('Rest over. Next set.'); } }
  };
  const drawWod = () => {
    const w = VALOR.data.wod[day], total = w.moves.reduce((a, m) => a + Math.min(8, +m.sets || 0), 0);
    wod.innerHTML = `<div class="wod__top"><h3 data-t="${esc(w.name)}">${esc(w.name)}</h3><button type="button" class="rest" data-skip aria-label="Skip the rest"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" pathLength="100"/><circle cx="20" cy="20" r="17" pathLength="100"/></svg><b></b></button></div>
      <ul class="moves">${w.moves.map((m, i) => `<li><span>${esc(m.name)}</span><span class="moves__s">${Array.from({ length: Math.min(8, +m.sets || 0) }, (_, s) => `<button type="button" data-set="${i}-${s}" aria-pressed="false" aria-label="${esc(m.name)}, set ${s + 1}">${s + 1}</button>`).join('')}</span></li>`).join('')}</ul>
      <p class="wod__say" role="status"></p><p class="wod__stamp" aria-hidden="true">Done</p>`;
    const paint = () => {
      const done = $$('[data-set]', wod).filter((b) => { const on = !!sets[`${day}-${b.dataset.set}`]; b.setAttribute('aria-pressed', on); return on; }).length;
      $('h3', wod).style.setProperty('--fill', total ? done / total : 0); wod.classList.toggle('is-done', total > 0 && done === total);
      $('.wod__say', wod).innerHTML = done === 0 ? 'Tap a set when it’s done. Your minute of rest starts itself.' : done < total ? `${done} of ${total} sets. Keep going.` : `That’s all ${total}. <a href="${wa(`Just finished ${w.name} on the Valor site: ${total} sets. Your turn.`).replace('/919634204482', '/')}" target="_blank" rel="noopener">Challenge a friend</a>`;
      return done === total;
    };
    paint(); drawRest(); wod.onclick = (e) => {
      const b = e.target.closest('[data-set]'); if (e.target.closest('[data-skip]')) { restEnd = 0; drawRest(); return; } if (!b) return;
      const k = `${day}-${b.dataset.set}`; sets[k] = !sets[k]; const all = paint(); buzz(14); clank(sets[k] ? 0.5 : 0.1);
      if (sets[k] && !all) { restEnd = Date.now() + RESTS * 1000; clearInterval(restT); restT = setInterval(drawRest, 250); } else restEnd = 0; drawRest(); if (all) puff(wod, 6);
    };
  };

  /* BMI: the sliders are Astryx, in join.source.jsx. Moving them picks a goal above */
  const bmi = ({ h, w }, pickGoal) => {
    const v = w / (h / 100) ** 2, k = v < 18.5 ? 0 : v < 25 ? 1 : v < 30 ? 2 : 3, box = $('#bmi'), was = box.dataset.k;
    $('#bmi-n').textContent = v.toFixed(1); $('#bmi-w').textContent = ['Under the healthy range. Eat, then lift slow and heavy', 'Healthy BMI range. Put some weight on the bar', 'Over the range. Muscle counts too, so lift, then move', 'Well over the range. Start easy, and ask a doctor first'][k];
    $('#bmi-pin').style.transform = `translateX(${clamp((v - 14) / 22) * $('.bmi__scale').clientWidth}px)`; $('#bmi-n').style.transform = calm ? '' : `scaleX(${clamp(0.7 + (v - 14) / 36, 0.7, 1.35)})`;
    $$('.bmi__scale i').forEach((i, n) => i.classList.toggle('is-on', n === k)); box.dataset.k = k;
    if (pickGoal && was !== String(k)) { setGoal(['muscle', 'strong', 'lean', 'lean'][k]); buzz(10); click(); }
  };
  let body = { h: 172, w: 72 }, touched = false; addEventListener('valor:bmi', (e) => { touched = touched || e.detail.h !== 172 || e.detail.w !== 72; body = e.detail; bmi(body, touched); }); bmi(body); addEventListener('resize', () => bmi(body));

  let day = new Date().getDay();
  /* ---------- coaches: a deck you throw ---------- */
  const deck = $('#deck'); let order = []; const DOODLE = ['d-crown', 'd-bar', 'd-bolt', 'd-smile', 'd-star', 'd-wave'];
  const stack = () => $$('.coach', deck).forEach((c) => { const i = order.indexOf(c.dataset.id); c.style.setProperty('--i', i); c.style.zIndex = 20 - i; c.toggleAttribute('inert', i > 0); c.classList.toggle('is-top', i === 0); });
  function drawDeck(sort) {
    const cs = VALOR.data.coaches; if (!cs.length) { deck.innerHTML = ''; return; }
    if (!order.length || order.length !== cs.length || !order.every((id) => cs.some((c) => c.id === id))) { order = cs.map((c) => c.id); deck.innerHTML = ''; sort = true; }
    if (sort) { const hit = cs.find((c) => c.goals.includes(goal)); if (hit) order = [hit.id, ...order.filter((id) => id !== hit.id)]; }
    if (!deck.children.length) deck.innerHTML = cs.map((c, i) => `<article class="coach" data-n="${i % 3}" data-id="${esc(c.id)}">${c.img ? `<img src="${pic(c.img)}" alt="" draggable="false">` : `<svg aria-hidden="true"><use href="#${DOODLE[i % 6]}"/></svg>`}<p class="coach__fit">Fits your goal</p><div><h4 class="coach__role"></h4><p class="coach__sk"></p><p class="coach__name"></p></div></article>`).join('');
    cs.forEach((c) => { const el = $(`[data-id="${CSS.escape(c.id)}"]`, deck); $('.coach__name', el).textContent = c.name; $('.coach__role', el).textContent = c.role; $('.coach__sk', el).textContent = c.skills; el.classList.toggle('is-fit', c.goals.includes(goal)); });
    stack();
  }
  const nextCoach = (dir = 1) => {
    const top = $('.coach.is-top', deck); if (!top) return; const done = () => { clank(0.2); order.push(order.shift()); top.style.removeProperty('transform'); stack(); say($('.coach.is-top .coach__role', deck).textContent); };
    if (calm) { done(); return; }
    top.animate([{ transform: getComputedStyle(top).transform }, { transform: `translate(${dir * 130}%,-6%) rotate(${dir * 16}deg)`, opacity: 0.2 }], { duration: 260, easing: 'cubic-bezier(.7,0,.84,0)' }).onfinish = done;
  };
  $('#crew-next').addEventListener('click', () => nextCoach());
  let hold = null;
  deck.addEventListener('pointerdown', (e) => { const c = e.target.closest('.coach.is-top'); if (!c || e.button) return; hold = { c, x: e.clientX }; c.setPointerCapture(e.pointerId); c.classList.add('is-held'); });
  deck.addEventListener('pointermove', (e) => { if (hold) { hold.d = e.clientX - hold.x; hold.c.style.transform = `translate(${hold.d}px,${Math.abs(hold.d) * -0.05}px) rotate(${hold.d * 0.05}deg)`; } });
  ['pointerup', 'pointercancel'].forEach((t) => deck.addEventListener(t, () => { if (!hold) return; const { c, d = 0 } = hold; hold = null; c.classList.remove('is-held'); if (Math.abs(d) > 80) nextCoach(Math.sign(d)); else c.style.removeProperty('transform'); }));

  /* ---------- timetable ---------- */
  const days = $('#days'), slots = $('#slots'), onlyBtn = $('#only'); let only = false; 
  days.innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => `<button type="button" role="tab" id="day-${d}" aria-controls="day-panel" data-day="${d}">${DAYS[d].slice(0, 3)}<span class="visually-hidden">${DAYS[d].slice(3)}</span></button>`).join('');
  const slotId = (c) => `${c.day}-${c.time}-${c.name}`;
  function drawSlots() {
    $$('[data-day]', days).forEach((b) => { const on = +b.dataset.day === day; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; const n = VALOR.data.classes.some((c) => c.day === +b.dataset.day && c.goal === goal); b.classList.toggle('has', n && only); });
    onlyBtn.setAttribute('aria-pressed', only); onlyBtn.textContent = only ? `Only “${GOALS[goal].name.toLowerCase()}”` : 'Only my goal';
    $('#day-panel').setAttribute('aria-labelledby', `day-${day}`);
    const list = VALOR.data.classes.filter((c) => +c.day === day && (!only || c.goal === goal)).sort((a, b) => a.time.localeCompare(b.time));
    slots.innerHTML = list.length ? list.map((c, i) => {
      const left = clamp(+c.left || 0, 0, +c.size || 0), mine = pass.slot?.id === slotId(c);
      return `<li class="slot${mine ? ' is-mine' : ''}${left ? '' : ' is-full'}" style="--i:${i}"><time>${esc(c.time)}</time><div><h4>${esc(c.name)}</h4><p class="slot__left"><span aria-hidden="true"><i style="transform:scaleX(${1 - left / (+c.size || 1)})"></i></span>${left ? `${left} of ${esc(c.size)} places left` : 'Full'}</p></div><button type="button" class="btn btn--ink" data-slot="${esc(slotId(c))}" ${left ? '' : 'disabled'}>${mine ? 'Held, remove' : left ? 'Hold my place' : 'Full'}</button></li>`;
    }).join('') : `<li class="slot slot--none"><h4>${day === 0 ? 'Sunday is for eating and sleeping' : 'Nothing for this goal today'}</h4>${only ? '<button type="button" class="btn btn--ink" data-all>Show every class</button>' : ''}</li>`;
  }
  days.addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) { day = +b.dataset.day; restEnd = 0; drawSlots(); drawWod(); clank(0.25); buzz(8); } });
  days.addEventListener('keydown', (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return; e.preventDefault(); day = (day + step + 7) % 7; restEnd = 0; drawSlots(); drawWod(); $(`[data-day="${day}"]`, days).focus(); });
  onlyBtn.addEventListener('click', () => { only = !only; drawSlots(); });
  slots.addEventListener('click', (e) => {
    if (e.target.closest('[data-all]')) { only = false; drawSlots(); return; }
    const b = e.target.closest('[data-slot]'); if (!b) return; const c = VALOR.data.classes.find((x) => slotId(x) === b.dataset.slot);
    punch('slot', pass.slot?.id === slotId(c) ? null : { id: slotId(c), label: `${c.name}, ${DAYS[c.day].slice(0, 3)} ${c.time}` }); drawSlots(); [...$$('[data-slot]', slots)].find((x) => x.dataset.slot === slotId(c))?.focus();
  });

  /* ---------- before and after ---------- */
  const ba = $('#ba'), bin = $('.ba__in'); const setBa = (v) => { ba.style.setProperty('--x', `${v}%`); };
  bin.addEventListener('input', () => { baT = 0; setBa(bin.value); if (bin.value % 8 < 1) click(); }); let baT = 0; setBa(calm ? 50 : 92);
  if (!calm) watch([ba], () => { const t0 = baT = performance.now(); bin.value = 92; const f = (t) => { if (baT !== t0) return; const k = clamp((t - t0) / 1500), v = 92 - 48 * (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2); bin.value = v; setBa(v); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, 0.45);

  /* ---------- membership: a bar that bends under its plates ---------- */
  const pick = $('#plan-pick'), pbar = $('#plan-bar'), pout = $('#plan-out'); let plan = 1, barUp = false;
  const rupee = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  { const KG = ['25', '25', '20', '15', '10', '5'], side = (d) => `<span class="bar__side bar__side--${d}">${KG.map((k) => `<i data-kg="${k}"><b>${k}</b></i>`).join('')}</span>`; pbar.innerHTML = `<svg class="bar__rod"><path/></svg>${side('l')}<span class="bar__mid">${vmark}</span>${side('r')}`; }
  const rod = $('path', pbar), [sideL, sideR] = $$('.bar__side', pbar); let sag = 0, sagV = 0, sagTo = 0, sagOn = false, sagT = 0, load = 0;
  const drawBar = () => { const w = pbar.clientWidth, c = pbar.clientHeight / 2, e = Math.tan(sag / 57.3) * w * 0.5; rod.setAttribute('d', `M0 ${c + e}Q${w * 0.3} ${c} ${w / 2} ${c}Q${w * 0.7} ${c} ${w} ${c + e}`); sideL.style.transform = `rotate(${-sag}deg)`; sideR.style.transform = `rotate(${sag}deg)`; };
  const sway = (now) => { const dt = clamp((now - sagT) / 1000, 0.004, 0.032); sagT = now; sagV += ((sagTo - sag) * 190 - 5.5 * sagV) * dt; sag += sagV * dt; drawBar(); if (Math.abs(sagV) > 0.02 || Math.abs(sagTo - sag) > 0.01) requestAnimationFrame(sway); else { sag = sagTo; drawBar(); sagOn = false; } };
  const whip = (kick = 0) => { sagV += kick; if (calm) { sag = sagTo; drawBar(); return; } if (!sagOn) { sagOn = true; sagT = performance.now(); requestAnimationFrame(sway); } };
  const loadBar = (pairs) => {
    if (pairs === load) return; const up = pairs > load; [sideL, sideR].forEach((s) => $$('i', s).forEach((p, i) => { p.style.transitionDelay = `${(up ? i - load : load - 1 - i) * 70}ms`; p.classList.toggle('is-on', i < pairs); }));
    for (let i = Math.min(load, pairs); i < Math.max(load, pairs); i++) { const n = up ? i - load : load - 1 - i; setTimeout(() => { sagTo = pairs * 0.55; whip(up ? 9 : -7); clank(up ? 0.9 - i * 0.12 : 0.1); }, 330 + n * 70); }
    load = pairs;
  };
  pbar.addEventListener('pointerdown', () => { whip(26); clank(0.8); buzz(18); }); onBar((x) => { if (Math.abs(x) > 0.12 && barSeen.size) whip(x * 1.6); }); const barSeen = near([pbar], '0px'); addEventListener('resize', drawBar); drawBar();
  const drawPlan = () => {
    const ps = VALOR.data.plans; plan = clamp(plan, 0, ps.length - 1); const p = ps[plan], price = parseFloat(String(p.price).replace(/[^\d.]/g, '')), perks = VALOR.data.benefits.filter(Boolean);
    pick.innerHTML = ps.map((x, i) => `<label><input type="radio" name="plan" value="${i}" ${i === plan ? 'checked' : ''}><span>${esc(x.name)}</span></label>`).join('');
    if (barUp || calm) loadBar(Math.round(((plan + 1) / ps.length) * 6)); const mine = pass.plan?.id === p.id;
    pout.innerHTML = `<div><p class="plans__price">${price > 0 ? rupee(price) : 'Ask the price'}</p><p>${price > 0 ? `${p.months > 1 ? `${rupee(price / p.months)} a month. ` : ''}` : 'It comes back with your booking. <span class="tag">To confirm</span> '}${esc(p.line)}</p></div>${perks.length ? `<ul>${perks.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}<button type="button" class="btn ${mine ? 'btn--line' : 'btn--lime'} btn--big" data-plan>${mine ? 'On your pass' : 'Put it on my pass'}</button>`;
  };
  watch([pbar], () => { barUp = true; drawPlan(); }, 0.4);
  pick.addEventListener('change', (e) => { plan = +e.target.value; drawPlan(); $$('input', pick)[plan].focus(); });
  pout.addEventListener('click', (e) => { if (!e.target.closest('[data-plan]')) return; const p = VALOR.data.plans[plan]; punch('plan', { id: p.id, label: p.name }); drawPlan(); $('[data-plan]', pout).focus(); });

  /* ---------- the first 100: run a finger over the board, take a number ---------- */
  const board100 = $('#hundred'), teeNo = $('#tee-no'), tee = $('#tee'); let num = pass.num?.id || 0;
  board100.innerHTML = Array.from({ length: 100 }, (_, i) => `<button type="button" role="radio" aria-checked="false" tabindex="${i ? -1 : 0}" data-num="${i + 1}">${i + 1}</button>`).join('');
  const cells = $$('button', board100), cols = () => getComputedStyle(board100).gridTemplateColumns.split(' ').length;
  const showNum = (n) => { num = n; teeNo.textContent = n || 27; cells.forEach((c, i) => { const on = i + 1 === n; c.setAttribute('aria-checked', on); c.tabIndex = on || (!n && !i) ? 0 : -1; }); };
  const press100 = (x, y) => { // the board dents under the finger
    const r = board100.getBoundingClientRect(), n = cols(), w = r.width / n, h = r.height / Math.ceil(100 / n);
    cells.forEach((c, i) => { const d = Math.hypot((x - r.left) / w - (i % n) - 0.5, (y - r.top) / h - Math.floor(i / n) - 0.5); c.style.transform = x === null || d > 3.2 ? '' : `scale(${(1 + 0.62 * Math.exp(-d * d * 0.7)).toFixed(3)})`; c.style.zIndex = d < 0.75 ? 2 : d < 1.6 ? 1 : ''; });
  };
  const flat = () => press100(null, null), under = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-num]'); return el ? +el.dataset.num : 0; };
  const takeNum = (n) => { if (!n) return; showNum(n); punch('num', { id: n, label: `No. ${n}` }); if (!calm) tee.firstElementChild.animate([{ transform: 'none' }, { transform: 'perspective(900px) rotateY(90deg)', offset: 0.5 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.65,0,.35,1)' }); };
  let sweep = 0; board100.addEventListener('pointermove', (e) => { if (!calm) press100(e.clientX, e.clientY); const n = under(e); if (e.buttons && n && n !== sweep) { sweep = n; showNum(n); buzz(5); click(); } }, { passive: true });
  board100.addEventListener('pointerdown', (e) => { sweep = under(e); if (!calm) press100(e.clientX, e.clientY); });
  addEventListener('pointerup', () => { if (sweep) { takeNum(sweep); sweep = 0; if (!mouse) flat(); } }); addEventListener('pointercancel', () => { sweep = 0; showNum(pass.num?.id || 0); flat(); }); board100.addEventListener('pointerleave', flat);
  board100.addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols(), ArrowUp: -cols() }[e.key], from = +document.activeElement.dataset.num || 1; if (s) { e.preventDefault(); const n = clamp(from + s, 1, 100); showNum(n); cells[n - 1].focus(); } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); takeNum(from); } });
  showNum(num);
  const teeName = $('#tee-name'), fitName = () => { const t = ($('#tee-in').value.trim() || 'You').toUpperCase(); teeName.textContent = t; teeName.style.fontSize = `${clamp(330 / Math.max(3, t.length), 26, 64)}px`; };
  $('#tee-in').addEventListener('input', fitName); fitName();
  $$('[data-tee]').forEach((b) => b.addEventListener('click', () => { tee.dataset.cloth = b.dataset.tee; $$('[data-tee]').forEach((o) => o.setAttribute('aria-pressed', o === b)); }));
  if (mouse && !calm) { tee.addEventListener('pointermove', (e) => { const r = tee.getBoundingClientRect(); tee.firstElementChild.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 26}deg) rotateX(${((e.clientY - r.top) / r.height - 0.5) * -14}deg)`; }); tee.addEventListener('pointerleave', () => tee.firstElementChild.style.removeProperty('transform')); }

  /* ---------- first visit ---------- */
  const dates = $('#dates'); const start = Math.max(Date.UTC(2026, 11, 27), Math.floor((Date.now() + 198e5) / 864e5) * 864e5);
  dates.innerHTML = Array.from({ length: 14 }, (_, i) => { const d = new Date(start + i * 864e5), iso = d.toISOString().slice(0, 10), mon = d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }); return `<label><input type="radio" name="day" value="${iso}" data-l="${DAYS[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()} ${mon}"><span>${DAYS[d.getUTCDay()].slice(0, 3)}<b>${d.getUTCDate()}</b>${mon}</span></label>`; }).join('');
  dates.addEventListener('change', (e) => punch('day', { id: e.target.value, label: e.target.dataset.l }));
  addEventListener('valor:pass', ({ detail: { key } }) => { if (key === 'day') $$('input', dates).forEach((i) => { i.checked = i.value === pass.day?.id; }); if (key === 'goal') drawGoal(); if (key === 'slot') drawSlots(); if (key === 'plan') drawPlan(); if (key === 'num') showNum(pass.num?.id || 0); });
  $$('input', dates).forEach((i) => { i.checked = i.value === pass.day?.id; });

  /* ---------- reviews (hidden until the gym approves one) and the face on the wall ---------- */
  const quote = $('#quote'); let q = 0, qT, qs = [], qStop = calm, qOver = false;
  const drawQuote = () => {
    if (!qs.length) { clearTimeout(qT); return; } const x = qs[q % qs.length]; clearTimeout(qT);
    quote.innerHTML = `<blockquote aria-live="${qStop ? 'polite' : 'off'}"><p>${esc(x.text).split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</p><footer>${esc(x.by)}</footer></blockquote><div class="quote__nav"><button type="button" class="btn btn--line" data-q="-1">Back</button><button type="button" class="btn btn--line" data-q="0">${qStop ? 'Play' : 'Pause'}</button><button type="button" class="btn btn--line" data-q="1">Next</button></div>`;
    if (!qStop) qT = setTimeout(function again() { if (qOver || document.hidden) { qT = setTimeout(again, 1500); return; } q++; drawQuote(); }, 6000);
  };
  VALOR.on((d) => { qs = d.quotes.filter((x) => x.on && x.text); q = 0; $('#voices').hidden = !qs.length; drawQuote(); });
  quote.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (!b) return; const s = +b.dataset.q; if (s) { q = (q + s + qs.length) % qs.length; qStop = true; } else qStop = !qStop; drawQuote(); $(`[data-q="${s}"]`, quote).focus(); });
  quote.addEventListener('pointerenter', () => { qOver = true; }); quote.addEventListener('pointerleave', () => { qOver = false; });

  if (mouse && !calm) { const eyes = $('#eyes'), face = $('#smile'); addEventListener('pointermove', (e) => { const r = face.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); eyes.style.transform = `translate(${Math.cos(a) * 5}px,${Math.sin(a) * 5}px)`; }, { passive: true }); }


  /* the last line gives when you lean on it */
  { const line = $('#push'), t = line.textContent; line.setAttribute('aria-label', t); line.setAttribute('role', 'img'); line.innerHTML = t.split(' ').map((w) => `<span aria-hidden="true">${[...w].map((c) => `<i data-l>${c}</i>`).join('')}</span>`).join(' '); lean(line); }

  /* cursor: the V, with a word when there is something to do */
  const cur = $('.cursor');
  if (mouse && !calm) {
    const word = $('span', cur); let x = 0, y = 0, cx = 0, cy = 0, live = false;
    const step = () => { cx += (x - cx) * 0.3; cy += (y - cy) * 0.3; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; if (Math.abs(x - cx) + Math.abs(y - cy) > 0.3) requestAnimationFrame(step); else live = false; };
    const aim = (el) => { const t = el?.closest?.('a,button,label,input,[data-cursor]'), w = t?.dataset.cursor; cur.classList.toggle('is-hot', !!t && !w); cur.classList.toggle('is-word', !!w); if (w) word.textContent = w; };
    follow(() => { if (cur.classList.contains('is-on')) aim(document.elementFromPoint(x, y)); }); // the page moved under a still hand
    addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY; cur.classList.add('is-on'); aim(e.target);
      if (!live) { live = true; requestAnimationFrame(step); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    addEventListener('pointerdown', () => cur.classList.add('is-down')); ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => cur.classList.remove('is-down')));
    // the main buttons lean towards the hand
    $$('.btn--big, .nav__join').forEach((b) => { b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px,${(e.clientY - r.top - r.height / 2) * 0.24}px)`; }); b.addEventListener('pointerleave', () => b.style.removeProperty('transform')); });
  }

  VALOR.on(() => { drawGoal(); drawDeck(); drawSlots(); drawPlan(); drawWod(); });
  setGoal(goal); drawPass();
})();
