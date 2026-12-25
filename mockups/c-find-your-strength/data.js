/* Valor Strength, Dehradun: every fact, zone and plan used by mockup C, in one place (window.VS).
   `confirm: true` marks things the gym still has to confirm; `sample: true` marks example content.
   Rule: no invented prices, coach names, reviews or hours are shown as real. */
(() => {
  const SELF = document.currentScript && document.currentScript.src;
  const BASE = SELF ? SELF.replace(/[^/]*$/, "") + "../shared/" : "../shared/";
  const PIN = "30.2750707,78.0404512";

  const VS = {
    img: (k) => `${BASE}img/${k}.jpg`,
    vid: (k) => (k ? `${BASE}video/${k}.mp4` : ""),
    poster: (k) => (k ? `${BASE}video/${k}.jpg` : ""),

    opening: { y: 2026, m: 12, d: 27, label: "Sunday 27 December 2026", short: "Sun 27 Dec", timeConfirm: true },
    founding: 100, // "First 100 members only": the gym's own post, 5 October 2026

    contact: {
      address: "Shivam Vihar, near Trihari Residences",
      locality: "Doon University Campus, Kedarpur",
      cityLine: "Dehradun, Uttarakhand 248012",
      phone: "+91 96342 04482",
      phoneHref: "tel:+919634204482",
      waNumber: "919634204482", // published as a phone number; WhatsApp use is to confirm
      email: "valorstrengthsupport@gmail.com",
      instagram: { handle: "@valorstrength.ddn", url: "https://www.instagram.com/valorstrength.ddn/" },
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${PIN}`,
      mapsEmbed: `https://www.google.com/maps?q=${PIN}&z=16&output=embed`,
    },

    // The five zones the gym listed in its 18 September reel. Order: top of the stack first.
    zones: [
      { n: "1", name: "HYROX", ask: "Run, push, carry", video: "stairs", vy: 6, tex: "stairs", rate: "Conditioning",
        parts: ["Running and stations", "Sled and turf track", "Carries and lunges", "Work under fatigue"],
        line: "Strength that still works when you're out of breath. Short stations, back to back, with running in between.",
        solves: ["Stamina", "Fat loss", "Race prep"],
        shots: [["render-floor", "The marked track", 60, true], ["stairs", "Stair jumps inside the building", 6], ["hall", "The main hall before fit-out", 22]] },
      { n: "2", name: "Powerlifting", ask: "Squat, bench, deadlift", video: "squat", vy: 62, tex: "squat-back", rate: "Max strength",
        parts: ["Squat racks", "Deadlift platform", "Bumper plates", "Chalk"],
        line: "Three lifts, done properly. A rack, a platform and enough plates to stay honest.",
        solves: ["Strength", "Confidence", "Technique"],
        shots: [["squat-back", "The squat rack", 62], ["deadlift", "A lifter between sets", 40], ["chalk", "Chalk before a heavy set", 48], ["drop", "25 kg bumper plates", 50]] },
      { n: "3", name: "Plate-loaded", ask: "Heavy, guided", video: "plate", vy: 52, tex: "plate", rate: "Size and strength",
        parts: ["Free-weight feel", "Guided path", "Load it plate by plate"],
        line: "Machines you load by hand. Go heavy on a guided path, without needing a spotter.",
        solves: ["Muscle", "Strength", "Solo training"],
        shots: [["plate", "Sliding a plate on", 50], ["grip", "Setting the grip", 40], ["render-floor", "The machine floor", 40, true]] },
      { n: "4", name: "Pin-loaded", ask: "Set the pin, go", still: "render-floor", vy: 40, tex: "render-floor", render: true, rate: "Easy to start",
        parts: ["Quick weight changes", "Clear, seated set-up", "One muscle at a time"],
        line: "Move the pin, start the set. The simplest place to begin, and the best place to finish a session.",
        solves: ["First weeks", "Muscle", "Easy on joints"],
        shots: [["hall", "The main hall before fit-out", 45]] },
      { n: "5", name: "Cardio", ask: "Build the engine", video: "fight", vy: 32, tex: "hall", rate: "Engine",
        parts: ["Warm-ups", "Steady work", "Intervals"],
        line: "The engine under everything else. Warm up here, finish here, or make it the whole session.",
        solves: ["Stamina", "Fat loss", "Recovery"],
        shots: [["stairs", "Stair work", 6], ["hall", "The main hall before fit-out", 45]] },
    ],

    // Seven ways to train: the five zones, the platform lifts filmed inside the gym, and one-to-one coaching (to confirm).
    programs: [
      { id: "power", name: "Powerlifting", kind: "Zone 2", cat: "strength", zone: "2", intensity: 5, img: "squat-back", video: "squat-back", y: 62, goal: "strong", best: ["Strength", "Technique"],
        short: "Squat, bench press and deadlift, in the rack and on the platform.",
        long: "Build the three big lifts with a rack, a platform and bumper plates. Start with the empty bar, add weight when the last rep still looks like the first." },
      { id: "hyrox", name: "HYROX zone", kind: "Zone 1", cat: "engine", zone: "1", intensity: 5, img: "stairs", video: "stairs", y: 6, goal: "engine", best: ["Stamina", "Race prep"], note: "HYROX is a trademark. Affiliation to confirm with the gym.",
        short: "Running, stations and carries, back to back.",
        long: "Conditioning built from simple, hard work: run, push, pull, carry, repeat. Train it for a race, or because nothing else gets you fit as fast." },
      { id: "lifts", name: "Platform lifts", kind: "Platform", cat: "strength", zone: "2", intensity: 4, img: "jerk", video: "jerk", y: 16, goal: "learn", best: ["Power", "Speed"], confirm: true,
        short: "Clean, jerk and snatch on the wooden platform.",
        long: "The fast lifts, filmed on Valor's own platform before opening. Whether they run as coached sessions is to confirm with the gym." },
      { id: "plate", name: "Plate-loaded", kind: "Zone 3", cat: "machines", zone: "3", intensity: 4, img: "plate", video: "plate", y: 52, goal: "muscle", best: ["Muscle", "Solo training"],
        short: "Machines you load by hand, plate by plate.",
        long: "A guided path with a free-weight feel. Good for heavy sets on your own and for adding size after the big lifts." },
      { id: "pin", name: "Pin-loaded", kind: "Zone 4", cat: "machines", zone: "4", intensity: 2, img: "render-floor", y: 45, render: true, goal: "learn", best: ["First weeks", "Muscle"],
        short: "Set the pin and start. The easiest way in.",
        long: "Selectorised machines for learning a movement, training one muscle at a time and finishing a session without setting up a bar." },
      { id: "cardio", name: "Cardio", kind: "Zone 5", cat: "engine", zone: "5", intensity: 3, img: "hall", video: "fight", y: 24, goal: "lose", best: ["Stamina", "Fat loss"],
        short: "Warm up, steady work or intervals.",
        long: "Use it for ten minutes before you lift, or for the whole session. Which machines are on the floor will be listed once the fit-out is finished." },
      { id: "pt", name: "One-to-one coaching", kind: "Coach", cat: "coaching", zone: "2", intensity: 3, img: "grip", video: "grip", y: 38, goal: "strong", best: ["Any goal", "Technique"], confirm: true,
        short: "A coach, your goal and a plan that moves with you.",
        long: "The gym says it is built by an experienced coach. Whether one-to-one and nutrition coaching are on offer, and what they cost, is to confirm." },
    ],

    // No prices are published. Durations are examples.
    plans: [
      { id: "m1", name: "1 month", months: 1 },
      { id: "m3", name: "3 months", months: 3 },
      { id: "m6", name: "6 months", months: 6 },
      { id: "m12", name: "12 months", months: 12 },
    ],
    planIncludes: ["All five training zones", "Racks, platform and bumper plates", "Plate-loaded and pin-loaded machines", "Cardio zone"],

    // The build, from the gym's own Instagram posts.
    story: [
      { d: "10", m: "Sep", title: "The shed goes up", text: "Steel trusses, cement bags and a first “We are coming soon” to Dehradun." },
      { d: "18", m: "Sep", title: "Five zones announced", text: "HYROX, powerlifting, plate-loaded, pin-loaded and cardio." },
      { d: "5", m: "Oct", title: "Pre-booking opens", text: "For the first 100 members only." },
      { d: "28", m: "Nov", title: "The launch shoot", text: "First squats and deadlifts under the new roof." },
      { d: "11", m: "Dec", title: "First plates arrive", text: "20 kg plates, unboxed on the rubber floor." },
    ],
    words: [
      { t: "The wait is over. The work begins now.", d: "5 October 2026" },
      { t: "No shortcuts. No excuses. Just strength, discipline, and a community built to push you further.", d: "5 October 2026" },
      { t: "Stronger people create a better world.", d: "Instagram bio" },
    ],

    team: [
      { name: "Head coach", role: "Strength", lead: true, creds: ["Name, photo and certificates to come from the gym", "Leads the training floor"], quote: "Built by an experienced coach to make you stronger.", by: "From Valor's reel, 18 September 2026" },
      { name: "Strength coach", role: "Racks and platform" },
      { name: "Conditioning coach", role: "HYROX and cardio zones" },
      { name: "Floor coach", role: "Machines and first weeks" },
      { name: "Front desk", role: "Memberships and visits", desk: true },
    ],

    faqs: [
      { q: "When does Valor open?", a: "Sunday 27 December 2026. The opening time is still to be confirmed, so message before you travel." },
      { q: "Where is it?", a: "Shivam Vihar, near Trihari Residences, Doon University Campus, Kedarpur, Dehradun 248012. Look for the charcoal steel building with the red V." },
      { q: "How does pre-booking work?", a: "Pre-booking is open for the first 100 members. Fill in the form here, then send it on WhatsApp or call +91 96342 04482. The gym confirms your place." },
      { q: "How much is membership?", a: "Prices are not published yet. Ask on WhatsApp, then type the quote into the plan calculator to see what each session costs." },
      { q: "I have never lifted. Can I join?", a: "Yes. Start with the pin-loaded machines and an empty bar. Pick “learn to lift” in the finder to see an example first week." },
      { q: "What are the daily timings?", a: "Daily hours, including any women's timings, will be added here once the gym confirms them." },
      { q: "Is there parking, or lockers and showers?", a: "To be confirmed with the gym before opening day." },
      { q: "What should I bring?", a: "Flat, clean training shoes, a towel and a water bottle. Chalk rules are to confirm." },
      { q: "Do you offer personal or nutrition coaching?", a: "To be confirmed. Say so in your pre-booking note and the gym can tell you what is available." },
    ],
  };

  /* ---------- helpers ---------- */
  VS.money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  VS.program = (id) => VS.programs.find((p) => p.id === id);
  VS.zone = (n) => VS.zones.find((z) => z.n === String(n));
  VS.wa = (text) => `https://wa.me/${VS.contact.waNumber}?text=${encodeURIComponent(text || "Hi Valor! I'd like to know more about membership.")}`;

  // Dehradun time (IST), whatever the viewer's timezone.
  VS.nowIST = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
  const O = VS.opening;
  VS.openAt = () => new Date(O.y, O.m - 1, O.d);
  // Whole calendar days until opening day (0 = today, negative = already open).
  VS.daysToOpen = () => { const n = VS.nowIST(); return Math.round((VS.openAt() - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
  VS.status = () => {
    const d = VS.daysToOpen();
    if (d > 0) return { open: false, short: `Opens ${O.short}`, text: `Opens ${O.label}` };
    if (d === 0) return { open: true, short: "Opening day", text: "Opening day is today. Time to confirm" };
    return { open: true, short: "Now open", text: "Open since 27 December 2026. Hours to confirm" };
  };

  // All-day calendar invite for opening day (the time is not confirmed yet).
  VS.ics = (details = "") => {
    const p = (n) => String(n).padStart(2, "0"), day = (x) => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}`;
    const s = VS.openAt(), e = new Date(O.y, O.m - 1, O.d + 1), t = (x) => x.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
    const c = VS.contact;
    const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Valor Strength//Website mockup//EN", "BEGIN:VEVENT", `UID:opening-${Date.now()}@valor-mockup`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${day(s)}`, `DTEND;VALUE=DATE:${day(e)}`,
      `SUMMARY:${t("Valor Strength opens (time to confirm)")}`, `LOCATION:${t(`${c.address}, ${c.locality}, ${c.cityLine}`)}`, `DESCRIPTION:${t(details)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "valor-opening-day.ics" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  window.VS = VS;
})();
