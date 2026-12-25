/**
 * ALL copy and facts for the Valor Strength site live here, so details can be edited in one file.
 * Source of truth: BRIEF.md (from VALOR_BRIEF.md). Never invent facts.
 * Anything with `confirmed: false` renders with a visible <Tag>.
 */

export const site = {
  name: "Valor Strength",
  shortName: "Valor",
  city: "Dehradun",
  tagline: "Stronger people create a better world.",
  metaDescription:
    "Valor Strength is a new strength gym at Shivam Vihar, Kedarpur, Dehradun, opening Sunday 27 December 2026. HYROX, powerlifting, plate-loaded, pin-loaded and cardio zones. Pre-booking is open for the first 100 members.",
} as const;

/** A value plus whether the client has confirmed it. Unconfirmed values show a TO CONFIRM tag. */
export type Fact<T> = { value: T; confirmed: boolean; note?: string };

export const opening = {
  date: "2026-12-27",
  label: "Sunday 27 December 2026",
  short: "27 Dec 2026",
  timeNote: "Opening time and daily hours",
} as const;

export const contact = {
  address: {
    line1: "Shivam Vihar, near Trihari Residences",
    line2: "Doon University Campus, Kedarpur",
    city: "Dehradun",
    region: "Uttarakhand",
    postalCode: "248012",
    country: "IN",
  },
  geo: { lat: 30.2750707, lng: 78.0404512 },
  phoneDisplay: "+91 96342 04482",
  phoneE164: "+919634204482",
  whatsapp: { value: "919634204482", confirmed: false, note: "Is this number on WhatsApp?" } as Fact<string>,
  email: { value: "valorstrengthsupport@gmail.com", confirmed: true } as Fact<string>,
  instagram: { value: { handle: "@valorstrength.ddn", url: "https://www.instagram.com/valorstrength.ddn/" }, confirmed: true } as Fact<{ handle: string; url: string }>,
} as const;

export const waLink = (text?: string) => `https://wa.me/${contact.whatsapp.value}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const telLink = `tel:${contact.phoneE164}`;
export const fullAddress = `${contact.address.line1}, ${contact.address.line2}, ${contact.address.city}, ${contact.address.region} ${contact.address.postalCode}`;
export const mapsQuery = `${contact.geo.lat},${contact.geo.lng}`;
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapsQuery)}&output=embed`;

// ── Values: the four plates on the bar ──────────────────────────────────────
export type PillarId = "courage" | "discipline" | "power" | "determination";
/** `tag` is shown over the picture, e.g. for 3D renders. */
export type MediaRef = { video?: string; photo?: string; alt?: string; tag?: string };
export type Pillar = { id: PillarId; word: string; role: string; line: string; media: MediaRef };

/** each plate, and the bar, in kg: 4 × 20 + 20 = 100 */
export const PLATE_KG = 20;

export const pillars: Pillar[] = [
  { id: "courage", word: "Courage", role: "To walk in", line: "Getting under the bar for the first time is the hard part. Everyone here has done it once.", media: { video: "chalk" } },
  { id: "discipline", word: "Discipline", role: "To come back", line: "Turn up, load the bar, write it down, add a little. No shortcuts, no excuses.", media: { video: "plate" } },
  { id: "power", word: "Power", role: "To move the weight", line: "Squat, pull and press on proper kit until heavy starts to feel normal.", media: { video: "squat" } },
  { id: "determination", word: "Determination", role: "To finish the set", line: "The last rep is the one you came for. Stay with it.", media: { video: "drop" } },
];
export const pillarById = (id: PillarId) => pillars.find((p) => p.id === id)!;

// ── Sections ────────────────────────────────────────────────────────────────
export const sections = [
  { id: "top", index: "01", label: "Valor Strength" },
  { id: "philosophy", index: "02", label: "What we stand on" },
  { id: "programs", index: "03", label: "Ways to train" },
  { id: "platform", index: "04", label: "The platform" },
  { id: "zones", index: "05", label: "Five zones" },
  { id: "coaches", index: "06", label: "Coaches & opening" },
  { id: "crew", index: "07", label: "The first 100" },
  { id: "proof", index: "08", label: "The build" },
  { id: "plans", index: "09", label: "Membership & pre-booking" },
  { id: "visit", index: "10", label: "Visit" },
] as const;
export type SectionId = (typeof sections)[number]["id"];
export const sectionById = (id: SectionId) => sections.find((s) => s.id === id)!;

/** Which sections load which plate of the progress bar. */
export const progressMap: { pillar: PillarId; from: SectionId; to: SectionId }[] = [
  { pillar: "courage", from: "philosophy", to: "programs" },
  { pillar: "discipline", from: "platform", to: "platform" },
  { pillar: "power", from: "zones", to: "zones" },
  { pillar: "determination", from: "coaches", to: "proof" },
];

export const nav = {
  links: [
    { label: "Values", href: "#philosophy" },
    { label: "Training", href: "#programs" },
    { label: "Platform", href: "#platform" },
    { label: "Zones", href: "#zones" },
    { label: "First 100", href: "#crew" },
    { label: "Membership", href: "#plans" },
    { label: "Visit", href: "#visit" },
  ],
  cta: { label: "Pre-book", href: "#book" },
} as const;

// ── 01 Hero ─────────────────────────────────────────────────────────────────
export const hero = {
  kicker: "Kedarpur, Dehradun · Opens Sunday 27 December 2026",
  headline: ["Train with", "Valor"],
  sub: "A new strength gym in Dehradun with HYROX, powerlifting, plate-loaded, pin-loaded and cardio zones. Pre-booking is open for the first 100 members.",
  /** capsules beside "VALOR" in the headline */
  capsules: [
    { label: "HYROX", p: "determination" },
    { label: "Powerlifting", p: "power" },
    { label: "Plate-loaded", p: "power" },
    { label: "Pin-loaded", p: "discipline" },
    { label: "Cardio", p: "courage" },
    { label: "First 100", p: "determination" },
  ],
  video: "film",
} as const;

// ── 02 Four plates, one bar ─────────────────────────────────────────────────
export const philosophy = {
  heading: "Four plates. One bar. Yours.",
  intro: "Four 20 kg plates on a 20 kg bar make 100. That is also how many founding members we are opening with.",
  centre: { word: "100 kg", line: "Four plates and the bar. Ready to lift." },
} as const;

export const bands = {
  b: ["No shortcuts", "No excuses", "Just strength", "The work begins now"],
} as const;

// ── 03 Ways to train ────────────────────────────────────────────────────────
/** `kit` = the vertical label on the picture */
export const programs = {
  heading: "Seven ways to get strong.",
  sub: "Barbells, platform lifts, machines and engine work in one shed. Coached sessions and class times are still to be announced.",
  list: [
    { name: "Squat", kit: "Rack", line: "A full rack, a straight bar and red plates.", pillar: "power", media: { video: "squat-back" } },
    { name: "Deadlift", kit: "Platform", line: "Pull from the floor on rubber that is made for it.", pillar: "determination", media: { video: "drop" } },
    { name: "Clean & jerk", kit: "Platform", line: "Floor to overhead, with bumper plates you can let go of.", pillar: "power", media: { video: "jerk" } },
    { name: "Snatch", kit: "Platform", line: "One pull, straight overhead. Start with an empty bar.", pillar: "courage", media: { video: "snatch" } },
    { name: "HYROX training", kit: "Zone", line: "A marked track for sleds, carries and lunges.", pillar: "determination", media: { photo: "render-sled", alt: "3D render of the track, with a painted start line and dumbbell racks", tag: "3D render" } },
    { name: "Machines", kit: "Loaded", line: "Plate-loaded and pin-loaded machines for steady progress.", pillar: "discipline", media: { video: "plate" } },
    { name: "Conditioning", kit: "Cardio", line: "A cardio zone, plus a timber staircase that does not go easy.", pillar: "courage", media: { video: "stairs" } },
  ] as { name: string; kit: string; line: string; pillar: PillarId; media: MediaRef | null }[],
};

// ── 04 Platform ─────────────────────────────────────────────────────────────
export const platform = {
  heading: ["Built for", "heavy."],
  sub: "The platform is a timber square set in black rubber, made to take a loaded bar coming down. Powerlifting has its own zone here.",
  points: [
    { title: "Timber and rubber", line: "Lift from firm timber. Drop on rubber.", confirmed: true },
    { title: "Rack and bumpers", line: "The launch shoot shows a Bravex rack and red Bravex bumper plates.", confirmed: true },
    { title: "Coached lifting", line: "Session times and the coach on the platform will be announced.", confirmed: false },
  ],
  drop: "Drop the bar",
  media: { banner: "platform", clip: { video: "jerk" } },
} as const;

// ── 05 Zones ────────────────────────────────────────────────────────────────
/** code = the letters stencilled on the bay door */
export type Zone = { id: string; name: string; code: string; line: string; media: MediaRef | null };
export const zones = {
  heading: "Five zones under one roof.",
  sub: "One steel shed, split by the kind of work you came to do.",
  note: "HYROX is a registered trademark. Any affiliation is still to be confirmed.",
  items: [
    { id: "hyrox", name: "HYROX", code: "HX", line: "A marked track for running and functional stations.", media: { photo: "render-sled", alt: "3D render of the training track with a painted start line", tag: "3D render" } },
    { id: "powerlifting", name: "Powerlifting", code: "PL", line: "Rack, bar, bumper plates and room to pull.", media: { photo: "squat", alt: "A lifter squatting with red plates in the rack" } },
    { id: "plate", name: "Plate-loaded", code: "PM", line: "Machines you load by hand, same plates as the bar.", media: { photo: "render-floor", alt: "3D render of the training floor with machines along the wall", tag: "3D render" } },
    { id: "pin", name: "Pin-loaded", code: "PN", line: "Set the pin, sit down, start the set.", media: null },
    { id: "cardio", name: "Cardio", code: "CV", line: "The engine work, close to everything else.", media: null },
  ] as Zone[],
  kit: {
    name: "Kit seen so far",
    line: "On the floor already.",
    rows: [
      { item: "Bravex power rack", value: "Launch shoot" },
      { item: "Bravex bumper plates", value: "Up to 25 kg" },
      { item: "Challenge plates", value: "20 kg" },
    ],
    note: "Taken from Valor's own reels. The full kit list is on its way.",
  },
} as const;

// ── 06 Coaches + road to opening ────────────────────────────────────────────
export const coaches = {
  heading: "Built by an experienced coach.",
  sub: "Built to make you stronger. Names, photos and certificates will go up as the team is confirmed.",
  giant: "Built to make you stronger",
  /** role cards only: the roles are placeholders and no names are published until the gym confirms them */
  people: [
    { role: "Head coach", line: "Looks after the programme and the floor.", confirmed: false, photo: "chalk", alt: "Chalked hands over a barbell" },
    { role: "Powerlifting coach", line: "Squat, bench and deadlift.", confirmed: false, photo: "drop", alt: "A loaded bar resting on the platform" },
    { role: "HYROX coach", line: "Pacing, stations and race practice.", confirmed: false, photo: "stairs", alt: "Timber stairs with red railings" },
    { role: "Floor coach", line: "Set-up, form and first sessions.", confirmed: false, photo: "plate", alt: "A hand sliding a plate onto the bar" },
  ],
} as const;

export const road = {
  title: "Road to opening",
  steps: [
    { date: "2026-09-10", when: "Sep", name: "Steel up, roof trusses on" },
    { date: "2026-11-21", when: "Nov", name: "Stairs and interior fit-out" },
    { date: "2026-12-11", when: "11 Dec", name: "First plates delivered" },
    { date: "2026-12-27", when: "27 Dec", name: "Doors open" },
  ],
} as const;

// ── 07 The first 100 + build story ──────────────────────────────────────────
export const crew = {
  heading: "The first 100.",
  sub: "A community built to push you further, starting with a hundred people. Here is what they are walking into.",
  events: [
    { name: "100 places", line: "Pre-booking is open to the first 100 members only.", confirmed: true },
    { name: "Places left", line: "Call or message us for today's number and the pre-booking price.", confirmed: false },
  ],
  strip: [
    { video: "shed", caption: "September. The frame" },
    { photo: "roof", caption: "November. Under the roof", alt: "Steel trusses under the roof during the fit-out" },
    { video: "grip", caption: "November. Launch shoot" },
    { video: "snatch", caption: "30 November. On the platform" },
    { photo: "delivery", caption: "11 December. First delivery", alt: "A blue 20 kg plate being lifted out of its box" },
    { video: "hall", caption: "The floor, before the kit" },
    { photo: "building-tall", caption: "The front, sign up", alt: "The Valor Strength building with its red and black sign" },
  ] as (MediaRef & { caption: string })[],
  trail: ["September", "27 December"],
  follow: "Follow the build",
} as const;

// ── 08 The build: what exists so far (no reviews or member results exist yet) ─
export const proof = {
  heading: "From bare steel to a gym.",
  sub: "We have no reviews to show you, because the doors are not open yet. We can show you the building.",
  numbers: [
    { value: "100", suffix: "", label: "Founding places" },
    { value: "5", suffix: "", label: "Training zones" },
    { value: "20", suffix: "kg", label: "First plates in" },
    { value: "27", suffix: "Dec", label: "Doors open" },
  ],
  facts: { title: "What you can see already", note: "All from Valor's own posts and its Google Maps listing." },
  themes: [
    { title: "Steel shed, arched roof", line: "Charcoal cladding outside, open trusses inside and a big window over the door." },
    { title: "Red-framed mirrors", line: "Set along dark walls, so you can check your line from the platform." },
    { title: "Mezzanine and stairs", line: "Timber steps, red railings. Already used for jumps." },
    { title: "Black rubber floor", line: "Rubber underfoot, with timber platforms set into it." },
  ],
  compare: {
    title: "Then and now",
    note: "Drag to compare.",
    items: [
      { caption: "Outside", before: { photo: "shed-tall", alt: "The bare steel frame in September", tag: "September" }, after: { photo: "building-tall", alt: "The finished front with the Valor Strength sign", tag: "December" } },
      { caption: "Inside", before: { photo: "roof", alt: "The roof trusses during the fit-out", tag: "Fit-out" }, after: { photo: "snatch", alt: "A lifter on the finished platform", tag: "In use" } },
    ],
  },
} as const;

// ── 09 Plans ────────────────────────────────────────────────────────────────
/** No prices are published anywhere yet: every card says "Call for price". */
export type Plan = { id: string; name: string; confirmed: boolean; note: string };
export const plans = {
  heading: "Get in before the doors do.",
  sub: "Pre-booking is open now. Prices are not published yet, so ask us directly.",
  featured: {
    name: "Pre-booking",
    big: "First 100",
    per: "members only",
    levels: [
      { id: "new", name: "New to lifting", note: "Tell us you are starting out and we will plan your first week around that." },
      { id: "lifting", name: "Already lift", note: "Tell us your lifts and what you train for. Bring your belt." },
    ],
  },
  list: [
    { id: "membership", name: "Gym membership", confirmed: false, note: "Lengths and prices" },
    { id: "pt", name: "Personal training", confirmed: false, note: "One-to-one coaching" },
    { id: "nutrition", name: "Nutrition coaching", confirmed: false, note: "Eating to train" },
  ] as Plan[],
} as const;

export const booking = {
  heading: "Take one of the 100.",
  sub: "Fill this in and it opens as a WhatsApp message to the gym. Prefer to talk? Call us.",
  interests: ["First 100 pre-booking", "Membership prices", "Powerlifting", "HYROX training", "Personal training"] as const,
} as const;

// ── 10 Visit + footer ───────────────────────────────────────────────────────
export const visit = {
  heading: "Look for the red V.",
  sub: "Shivam Vihar, near Trihari Residences on the Doon University side of Kedarpur.",
  bg: "building",
  mapButton: "Load the map",
} as const;

export const footer = {
  line: "Are you ready to become stronger?",
  meaning: "Stronger people create a better world.",
} as const;
