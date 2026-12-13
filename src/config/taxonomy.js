// Category → sub-category tree. This drives the header mega-menu, the category
// landing pages (/category/:slug), shop filters and the admin product form.
// To add a new book type: add a string to the right `subs` array. That's it.

export const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const C = (name, icon, tone, blurb, subs) => ({
  name,
  slug: slugify(name),
  icon,
  tone,
  blurb,
  subs: subs.map((s) => (typeof s === "string" ? { name: s, icon: "" } : { name: s[0], icon: s[1] })),
});

export const EXAMS = [
  ["SSC", "🏛️", "CGL · CHSL · MTS · GD"],
  ["Banking", "🏦", "IBPS · SBI · RBI"],
  ["Railway", "🚆", "RRB NTPC · Group D"],
  ["Odisha", "📗", "OSSC · OSSSC · OPSC"],
  ["UPSC", "⚖️", "Prelims · Mains · CSAT"],
  ["Defence", "🎖️", "NDA · CDS · AFCAT"],
  ["Teaching", "👩‍🏫", "CTET · OTET · TET"],
  ["All Exams", "🏆", "Aptitude · Reasoning · GK"],
];

export const CATEGORIES = [
  C("Books", "📚", "indigo", "Odia literature, novels, spiritual reads, children's books and school textbooks.", [
    ["Odia Literature", "✍️"],
    ["Novels", "📖"],
    ["Short Stories", "📜"],
    ["Poetry", "🪶"],
    ["Spiritual & Devotional", "🪔"],
    ["History & Culture", "🏛️"],
    ["Biography", "👤"],
    ["Children's Books", "🧸"],
    ["Textbooks", "🎓"],
  ]),
  C("Stationery", "✏️", "blue", "Notebooks, pens, geometry boxes and everyday desk essentials.", [
    ["Notebooks", "📓"],
    ["Pens & Writing", "🖊️"],
    ["Geometry & Drawing", "📐"],
    ["Files & Folders", "🗂️"],
    ["Desk Supplies", "📎"],
  ]),
  C("Exam Materials", "📝", "violet", "Board-exam sample papers, question banks and revision guides.", [
    ["CBSE", "🏫"],
    ["ICSE", "🏫"],
    ["Odisha Board", "📗"],
    ["Sample Papers", "📄"],
    ["Question Banks", "❓"],
  ]),
  C("Art & Craft", "🎨", "pink", "Colours, sketching and craft supplies for school projects and hobbies.", [
    ["Colours & Paints", "🎨"],
    ["Drawing & Sketching", "✏️"],
    ["Craft Supplies", "✂️"],
  ]),
  C("Lab Materials", "🧪", "green", "Practical kits and record books for science students.", [
    ["Practical Kits", "🧪"],
    ["Record Books", "📒"],
    ["Lab Accessories", "🔬"],
  ]),
  C("Print & Binding", "🖨️", "orange", "Paper, printing and binding for reports, notes and projects.", [
    ["Paper", "📄"],
    ["Printing", "🖨️"],
    ["Binding & Lamination", "📎"],
  ]),
  C("Competitive Exams", "🏆", "amber", "Guides, practice sets and previous papers for government exams.", EXAMS.map(([n, e]) => [n, e])),
  C("Student Combos", "🎁", "rose", "Ready-made bundles that save money and time.", [
    ["School Kits", "🎒"],
    ["Exam Kits", "🎯"],
  ]),
];

export const CATS = CATEGORIES.map((c) => [c.name, c.icon]);
export const getCategoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
export const getCategory = (name) => CATEGORIES.find((c) => c.name === name);
export const catLink = (name, sub) =>
  `/category/${slugify(name)}${sub ? `?sub=${encodeURIComponent(sub)}` : ""}`;
export const shopLink = (name, sub) => {
  const p = new URLSearchParams();
  if (name) p.set("cat", name);
  if (sub) p.set("sub", sub);
  const s = p.toString();
  return `/shop${s ? `?${s}` : ""}`;
};
