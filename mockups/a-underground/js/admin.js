/* Owner's dashboard demo. It edits the same content object the site reads; the preview updates through the storage event. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), D = () => VALOR.data, { esc, still } = VALOR;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const GOALS = { muscle: 'Build muscle', lean: 'Lose fat', strong: 'Get strong', fit: 'Get fit' };
  const get = (p) => p.split('.').reduce((o, k) => o?.[k], D());
  const put = (p, v) => { const ks = p.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], D())[last] = v; };
  const field = (p, label, type = 'text', extra = '') => `<label class="f"><span>${label}</span><input type="${type}" data-p="${p}" value="${esc(get(p))}" ${extra}></label>`;
  const area = (p, label) => `<label class="f"><span>${label}</span><textarea rows="2" data-p="${p}">${esc(get(p))}</textarea></label>`;
  const choose = (p, label, opts) => `<label class="f"><span>${label}</span><select data-p="${p}">${opts.map(([v, t]) => `<option value="${v}" ${String(get(p)) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const tick = (p, label) => `<label class="t"><input type="checkbox" data-p="${p}" ${get(p) ? 'checked' : ''}><span>${label}</span></label>`;
  const row = (list, i, html, name) => `<li class="r">${html}<button type="button" class="x" data-del="${list}.${i}">Remove<span class="vh"> ${esc(name)}</span></button></li>`;
  const add = (list, text) => `<button type="button" class="b" data-add="${list}">${text}</button>`;
  let wd = new Date().getDay(), cd = new Date().getDay() || 1;

  const BLANK = {
    plans: () => ({ id: `p${Date.now()}`, name: 'New plan', months: 1, price: '', line: '' }), benefits: () => 'New benefit', ticker: () => 'New line',
    coaches: () => ({ id: `c${Date.now()}`, role: 'Coach', name: '', skills: '', goals: ['fit'], img: '' }),
    classes: () => ({ day: cd, time: '18:00', name: 'New class', goal: 'fit', size: 12, left: 12 }),
    quotes: () => ({ text: '', by: '', on: false }), stats: () => ({ n: '', unit: '', label: '' }),
  };
  const MODS = {
    banner: ['Banner and ticker', 'hero', () => `${field('hero.title', 'Headline')}${area('hero.line', 'Sentence under it')}<h2>Moving ticker</h2><ul>${D().ticker.map((_, i) => row('ticker', i, field(`ticker.${i}`, `Line ${i + 1}`), `line ${i + 1}`)).join('')}</ul>${add('ticker', 'Add a line')}`],
    event: ['Countdown', 'soon', () => `<p>Point the clock at the opening, a challenge or an offer.</p>${field('event.name', 'Event')}${field('event.date', 'Date', 'date')}${field('event.note', 'Note under the clock')}`],
    stats: ['Numbers', 'zones', () => `<p>Coaches, equipment, members. A line without a number stays hidden on the site.</p><ul>${D().stats.map((s, i) => row('stats', i, `${field(`stats.${i}.n`, 'Number', 'text', 'inputmode="numeric"')}${field(`stats.${i}.unit`, 'Unit')}${field(`stats.${i}.label`, 'What it counts')}`, s.label)).join('')}</ul>${add('stats', 'Add a number')}`],
    wod: ['Workout of the day', 'timetable', () => `<div class="pick" role="group" aria-label="Day">${DAYS.map((d, i) => `<button type="button" data-wd="${i}" aria-pressed="${i === wd}">${d.slice(0, 3)}</button>`).join('')}</div>${field(`wod.${wd}.name`, `${DAYS[wd]}’s title`)}<ul>${D().wod[wd].moves.map((m, i) => row(`wod.${wd}.moves`, i, `${field(`wod.${wd}.moves.${i}.name`, 'Exercise')}${field(`wod.${wd}.moves.${i}.sets`, 'Sets', 'number', 'min="1" max="8"')}`, m.name)).join('')}</ul>${add(`wod.${wd}.moves`, 'Add an exercise')}`],
    plans: ['Membership', 'membership', () => `<p>Leave a price empty and the site says “Ask the price”.</p><ul>${D().plans.map((p, i) => row('plans', i, `${field(`plans.${i}.name`, 'Plan')}${field(`plans.${i}.price`, 'Price in ₹', 'text', 'inputmode="numeric" placeholder="Not set"')}${field(`plans.${i}.months`, 'Months', 'number', 'min="1"')}${field(`plans.${i}.line`, 'Line')}`, p.name)).join('')}</ul>${add('plans', 'Add a plan')}<h2>What’s included</h2><ul>${D().benefits.map((b, i) => row('benefits', i, field(`benefits.${i}`, `Benefit ${i + 1}`), b)).join('')}</ul>${add('benefits', 'Add a benefit')}`],
    classes: ['Timetable', 'timetable', () => `<div class="pick" role="group" aria-label="Day">${DAYS.map((d, i) => `<button type="button" data-cd="${i}" aria-pressed="${i === cd}">${d.slice(0, 3)}</button>`).join('')}</div><ul>${D().classes.map((c, i) => (+c.day === cd ? row('classes', i, `${field(`classes.${i}.time`, 'Time', 'time')}${field(`classes.${i}.name`, 'Class')}${choose(`classes.${i}.goal`, 'Goal', Object.entries(GOALS))}${field(`classes.${i}.size`, 'Places', 'number', 'min="1"')}${field(`classes.${i}.left`, 'Left', 'number', 'min="0"')}`, c.name) : '')).join('')}</ul>${add('classes', `Add a class on ${DAYS[cd]}`)}`],
    coaches: ['Coaches', 'coaches', () => `<ul>${D().coaches.map((c, i) => row('coaches', i, `${field(`coaches.${i}.name`, 'Name', 'text', 'placeholder="Name to confirm"')}${field(`coaches.${i}.role`, 'Role')}${field(`coaches.${i}.skills`, 'Good at')}<label class="f"><span>Photo</span><input type="file" accept="image/*" data-photo="coaches.${i}.img"></label><fieldset><legend>Fits these goals</legend>${Object.entries(GOALS).map(([g, t]) => `<label class="t"><input type="checkbox" data-goal="${i}" value="${g}" ${c.goals.includes(g) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`, c.role)).join('')}</ul>${add('coaches', 'Add a coach')}`],
    gallery: ['Gallery', 'space', () => `<label class="f"><span>Add a photo</span><input type="file" accept="image/*" data-photo="gallery"></label><ul class="g">${D().gallery.map((g, i) => row('gallery', i, `<img src="${still(g)}" alt="" width="96" height="72">${field(`gallery.${i}.cap`, 'Caption')}${tick(`gallery.${i}.on`, 'Show it')}`, g.cap)).join('')}</ul>`],
    quotes: ['Reviews', 'voices', () => `<p>The section stays off the site until you approve one. Only publish words a member has really said and agreed to share.</p><ul>${D().quotes.map((q, i) => row('quotes', i, `${area(`quotes.${i}.text`, 'What they said')}${field(`quotes.${i}.by`, 'Name')}${tick(`quotes.${i}.on`, 'Approved, show it')}`, `review ${i + 1}`)).join('')}</ul>${add('quotes', 'Add a review')}`],
    leads: ['Bookings', 'join', () => { const l = VALOR.leads(); return l.length ? `<ul>${l.map((x) => `<li class="r lead"><div><h2>${esc(x.name)}</h2><p>${esc(new Date(x.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))}${x.phone ? `, ${esc(x.phone)}` : ''}</p><p>${x.bits.map(esc).join('<br>')}</p></div><label class="f"><span>Status</span><select data-lead="${x.id}">${['New', 'Called', 'Visit booked', 'Joined', 'Not now'].map((s) => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label></li>`).join('')}</ul>` : '<p>No bookings yet. Fill in the pass on the site in this browser and send it: it appears here.</p>'; }],
  };
  let mod = 'plans';
  const nav = () => { const n = VALOR.leads().filter((l) => l.status === 'New').length; $('#mods').innerHTML = Object.entries(MODS).map(([k, [t]]) => `<button type="button" data-m="${k}" ${k === mod ? 'aria-current="page"' : ''}>${t}${k === 'leads' && n ? ` <b>${n}</b>` : ''}</button>`).join(''); };
  const draw = () => { nav(); $('#edit').innerHTML = `<h1>${MODS[mod][0]}</h1>${MODS[mod][2]()}`; };
  const show = () => { const w = $('#view').contentWindow, el = w?.document?.getElementById(MODS[mod][1]); if (el) w.scrollTo({ top: el.getBoundingClientRect().top + w.scrollY - 64, behavior: 'instant' }); };
  let t; const save = () => { const ok = VALOR.save(); $('#saved').textContent = ok ? 'Updated' : 'Too big to save. Remove a photo'; clearTimeout(t); t = setTimeout(() => { $('#saved').textContent = ''; }, 2200); };
  const shrink = (file) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const k = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); ok({ src: c.toDataURL('image/jpeg', 0.72), w: c.width, h: c.height }); }; i.onerror = no; i.src = URL.createObjectURL(file); });

  $('#mods').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) { mod = b.dataset.m; draw(); show(); $(`[data-m="${mod}"]`).focus(); } });
  $('#edit').addEventListener('input', (e) => {
    const el = e.target, p = el.dataset.p;
    if (p) { put(p, el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value); save(); }
    if (el.dataset.goal) { const c = D().coaches[el.dataset.goal]; c.goals = el.checked ? [...c.goals, el.value] : c.goals.filter((g) => g !== el.value); save(); }
  });
  $('#edit').addEventListener('change', async (e) => {
    const el = e.target;
    if (el.dataset.lead) { VALOR.setLeads(VALOR.leads().map((l) => (String(l.id) === el.dataset.lead ? { ...l, status: el.value } : l))); nav(); }
    if (el.dataset.photo && el.files[0]) {
      try { const s = await shrink(el.files[0]); if (el.dataset.photo === 'gallery') D().gallery.unshift({ src: s.src, cap: el.files[0].name.replace(/\.\w+$/, ''), w: s.w, h: s.h, on: true }); else put(el.dataset.photo, s.src); save(); draw(); } catch (x) { $('#saved').textContent = 'That file isn’t a photo I can read'; }
    }
  });
  $('#edit').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const { del, add: a, wd: w, cd: c } = b.dataset;
    if (w) wd = +w; if (c) cd = +c;
    if (del) { const ks = del.split('.'), i = +ks.pop(); get(ks.join('.')).splice(i, 1); save(); }
    if (a) { get(a).push((BLANK[a] || (() => ({ name: 'New exercise', sets: 3 })))()); save(); }
    draw(); const f = a ? [...document.querySelectorAll('.r')].pop()?.querySelector('input,textarea') : w ? $(`[data-wd="${w}"]`) : c ? $(`[data-cd="${c}"]`) : $('#edit h1'); if (f) { if (f.tagName === 'H1') f.tabIndex = -1; f.focus(); }
  });
  let sure = false; $('#reset').addEventListener('click', (e) => { const b = e.currentTarget; if (!sure) { sure = true; b.textContent = 'Press again to undo every change'; setTimeout(() => { sure = false; b.textContent = 'Reset the demo'; }, 3000); return; } VALOR.reset(); sure = false; b.textContent = 'Reset the demo'; draw(); $('#view').contentWindow.location.reload(); });
  $('#view').addEventListener('load', () => setTimeout(show, 400));
  addEventListener('storage', (e) => { if (e.key === 'valor-a-leads') { nav(); if (mod === 'leads') draw(); } });
  draw();
})();
