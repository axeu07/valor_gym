/* Everything the gym can change, in one place. The site and admin.html both read it.
   In this mockup edits are kept in this browser (localStorage). A real build swaps load/save for a database. */
(() => {
  const KEY = 'valor-a-content-2', LEADS = 'valor-a-leads';
  const set3 = (...names) => names.map((name) => ({ name, sets: 3 }));
  const defaults = {
    hero: { title: 'Earn your strength', line: 'Dehradun’s training culture gets its own address on Sunday 27 December.' },
    ticker: ['No excuses', 'Train hard', 'Show up', 'Go again'],
    event: { name: 'Doors open in', date: '2026-12-27', note: '' },
    stats: [
      { n: '', unit: '', label: 'coaches' },
      { n: '', unit: '', label: 'pieces of equipment' },
      { n: '', unit: '', label: 'members' },
    ],
    wod: [ // Sunday first, like Date.getDay()
      { name: 'Reset day', moves: set3('Hip openers', 'Dead hang', 'Easy bike', 'Deep squat hold') },
      { name: 'Leg day', moves: set3('Squats', 'Leg press', 'Lunges', 'Hamstring curls') },
      { name: 'Push day', moves: set3('Bench press', 'Overhead press', 'Dips', 'Triceps pushdown') },
      { name: 'Engine day', moves: set3('Sled push', 'Row', 'Wall balls', 'Stair runs') },
      { name: 'Pull day', moves: set3('Deadlift', 'Barbell row', 'Pull-ups', 'Hammer curls') },
      { name: 'Big three', moves: set3('Squat', 'Bench press', 'Deadlift', 'Plank') },
      { name: 'Carry day', moves: set3('Farmer carry', 'Sandbag lunge', 'Sled pull', 'Burpees') },
    ],
    plans: [
      { id: 'm1', name: '1 month', months: 1, price: '', line: 'Long enough to know.' },
      { id: 'm3', name: '3 months', months: 3, price: '', line: 'Long enough to feel it.' },
      { id: 'm6', name: '6 months', months: 6, price: '', line: 'Long enough to see it.' },
      { id: 'm12', name: '12 months', months: 12, price: '', line: 'Long enough for everyone else to see it.' },
    ],
    benefits: [],
    coaches: [
      { id: 'head', role: 'Head coach', name: '', skills: 'Programme design, first assessments', goals: ['fit'], img: '' },
      { id: 'power', role: 'Powerlifting coach', name: '', skills: 'Squat, bench, deadlift', goals: ['strong', 'muscle'], img: '' },
      { id: 'hyrox', role: 'HYROX coach', name: '', skills: 'Sleds, running, pacing', goals: ['lean', 'fit'], img: '' },
      { id: 'food', role: 'Nutrition coach', name: '', skills: 'Protein, portions, habits', goals: ['lean', 'muscle'], img: '' },
    ],
    classes: [
      { day: 1, time: '06:30', name: 'Barbell basics', goal: 'strong', size: 12, left: 7 },
      { day: 1, time: '08:00', name: 'Machine circuit', goal: 'muscle', size: 14, left: 9 },
      { day: 1, time: '17:30', name: 'Sled and run', goal: 'lean', size: 10, left: 3 },
      { day: 1, time: '19:00', name: 'Open floor', goal: 'fit', size: 30, left: 18 },
      { day: 2, time: '06:30', name: 'Stair club', goal: 'lean', size: 12, left: 5 },
      { day: 2, time: '08:00', name: 'First lift', goal: 'fit', size: 8, left: 4 },
      { day: 2, time: '18:30', name: 'Bench night', goal: 'muscle', size: 12, left: 0 },
      { day: 3, time: '06:30', name: 'Barbell basics', goal: 'strong', size: 12, left: 6 },
      { day: 3, time: '17:30', name: 'Engine room', goal: 'lean', size: 14, left: 8 },
      { day: 3, time: '19:00', name: 'Back and arms', goal: 'muscle', size: 14, left: 2 },
      { day: 4, time: '06:30', name: 'Pull day', goal: 'strong', size: 12, left: 9 },
      { day: 4, time: '08:00', name: 'First lift', goal: 'fit', size: 8, left: 5 },
      { day: 4, time: '18:30', name: 'Sled and run', goal: 'lean', size: 10, left: 6 },
      { day: 5, time: '06:30', name: 'Big three', goal: 'strong', size: 12, left: 1 },
      { day: 5, time: '17:30', name: 'Machine circuit', goal: 'muscle', size: 14, left: 11 },
      { day: 5, time: '19:00', name: 'Open floor', goal: 'fit', size: 30, left: 22 },
      { day: 6, time: '07:30', name: 'Saturday simulation', goal: 'lean', size: 20, left: 13 },
      { day: 6, time: '09:30', name: 'Technique clinic', goal: 'strong', size: 10, left: 4 },
      { day: 6, time: '11:00', name: 'Bring a friend', goal: 'fit', size: 20, left: 16 },
    ],
    gallery: [
      { src: 'hall', clip: true, cap: 'The hall before kit went in', w: 18, h: 25, on: true },
      { src: 'render-sled', cap: 'Sled track, 3D render', w: 16, h: 9, on: true },
      { src: 'squat', clip: true, cap: 'The rack, launch shoot', w: 9, h: 14, on: true },
      { src: 'rope', clip: true, cap: 'Skipping, from the launch teaser', w: 9, h: 14, on: true },
      { src: 'render-floor', cap: 'Main floor, 3D render', w: 16, h: 9, on: true },
      { src: 'clean', clip: true, cap: 'Clean and jerk, camera rolling', w: 18, h: 25, on: true },
      { src: 'plate', clip: true, cap: 'Loading up', w: 9, h: 14, on: true },
      { src: 'drop', clip: true, cap: 'Bumpers on the rubber', w: 9, h: 14, on: true },
    ],
    quotes: [], // the reviews section stays off the page until the gym approves a real one
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const load = () => ({ ...clone(defaults), ...read(KEY, {}) });
  const subs = [];
  const api = {
    data: load(), defaults: clone(defaults),
    save() { try { localStorage.setItem(KEY, JSON.stringify(api.data)); return true; } catch (e) { return false; } },
    reset() { localStorage.removeItem(KEY); api.data = load(); },
    on(fn) { subs.push(fn); fn(api.data); },
    leads: () => read(LEADS, []),
    setLeads(l) { try { localStorage.setItem(LEADS, JSON.stringify(l)); } catch (e) { /* storage blocked */ } },
    esc: (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
    still: (g) => (g.clip ? `clips/${encodeURIComponent(g.src)}.jpg` : api.pic(g.src)),
    pic: (src) => (/^data:image\//.test(src) ? src : `../shared/img/${encodeURIComponent(src)}.jpg`),
  };
  addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { api.data = load(); subs.forEach((f) => f(api.data)); } });
  window.VALOR = api;
})();
