// Demo product data (used only when VITE_API_URL is empty).
// Prices are placeholders – edit them in Admin → Products.

const BASE = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
export const img = (file) => `${BASE}images/books/${file}`;

export const art = (emoji, color) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${color}'/><stop offset='1' stop-color='#ffffff'/></linearGradient></defs><rect width='400' height='400' fill='url(#g)'/><text x='200' y='255' font-size='190' text-anchor='middle'>${emoji}</text></svg>`,
  )}`;

const GENERIC_DESC = "100% original product. Same-day delivery in Rayagada. 7-day easy returns.";

// generic item (stationery etc.)
const item = (id, name, cat, sub, meta, price, mrp, emoji, color, min = 1, max = 10, extra = {}) => ({
  id, name, cat, sub, meta, price, mrp, min, max,
  stock: 100,
  best: id < 7,
  images: [art(emoji, color), art(emoji, "#e8ecff"), art(emoji, "#fff1e6")],
  desc: GENERIC_DESC,
  ...extra,
});

// book with a real cover
const book = (id, name, sub, price, mrp, file, author, desc, extra = {}) => ({
  id, name, cat: "Books", sub, price, mrp,
  min: 1, max: 5, stock: 25, best: false,
  author, lang: "Odia", images: [img(file)], desc, ...extra,
});

const exam = (id, name, sub, price, mrp, emoji, color) =>
  item(id, name, "Competitive Exams", sub, "Exam guide", price, mrp, emoji, color, 1, 10, { best: false });

export const SEED = [
  book(101, "Jhara Shephali (ଝରା ଶେଫାଳୀ)", "Odia Literature", 250, 299, "jhara-shephali.jpg", "Sikta Kar",
    "A collection by Sikta Kar in Odia, wrapped in a beautiful Pattachitra-inspired cover.", { best: true, monthTop: true }),
  book(102, "Bhija Shrabani (ଭିଜା ଶ୍ରାବଣୀ)", "Odia Literature", 250, 299, "bhija-shrabani.jpg", "Sikta Kar",
    "A lyrical Odia read by Sikta Kar that captures the mood of the monsoon.", { best: true, viral: true }),
  book(103, "Katha Nilashailara (କଥା ନୀଳଶୈଳର)", "History & Culture", 299, 350, "katha-nilashailara.jpg", "Chandan Subudhi",
    "Best-selling Odia book on the story of Nilashaila, the sacred hill of Lord Jagannath.", { best: true, monthTop: true, viral: true }),
  book(104, "Batighara (ବତିଘର)", "Short Stories", 220, 260, "batighara.jpg", "Snigdha Tripathi",
    "Nostalgic Odia writing by Snigdha Tripathi about childhood and the generation that grew up before screens.", { best: true }),
  book(105, "Swati Lagna (ସ୍ୱାତୀ ଲଗ୍ନା)", "Novels", 275, 325, "swati-lagna.jpg", "Sikta Kar",
    "An Odia novel (upanyasa) by Sikta Kar.", { best: true }),
  book(106, "Phalguni (ଫାଲଗୁନି)", "Odia Literature", 230, 275, "phalguni.jpg", "Snigdha Tripathi",
    "An Odia book by Snigdha Tripathi.", { best: true }),
  book(107, "Upanishad Rasamadhuri – Part 1", "Spiritual & Devotional", 320, 380, "upanishad-rasamadhuri.jpg", "Dr. Rabindra Kumar Mahapatra",
    "Isha, Kena, Katha, Mundaka and Shvetashvatara Upanishads rendered in both verse and prose."),
  book(108, "Abhilasha (ଅଭିଳାଷା)", "Odia Literature", 220, 260, "abhilasha.jpg", "Snigdha Tripathi",
    "A heartfelt Odia book by Snigdha Tripathi.", { viral: true }),
  {
    id: 109,
    name: "Educart CBSE Class 9 – 10 Sample Papers Mathematics",
    cat: "Exam Materials", sub: "CBSE", meta: "Class 9 · 2027 Exams",
    price: 315, mrp: 395, min: 1, max: 10, stock: 60,
    best: true, monthTop: true, author: "Educart", lang: "English",
    images: [img("educart-cbse-class9-maths.jpg")],
    desc: "10 sample papers with topper-style solutions, based on the new NCERT (Ganita Manjari) 2026-27 and the latest CBSE sample paper. Competency-based questions added.",
  },

  // ---- Competitive exams (placeholder titles/prices) ----
  exam(201, "SSC CGL Complete Guide", "SSC", 399, 499, "🏛️", "#e6e9ff"),
  exam(202, "SSC CHSL / MTS Practice Sets", "SSC", 299, 375, "📋", "#e3f2ff"),
  exam(203, "SSC GD Constable Previous Papers", "SSC", 249, 320, "🛡️", "#e0f7ef"),
  exam(204, "Banking Awareness (IBPS / SBI)", "Banking", 325, 400, "🏦", "#fff1e6"),
  exam(205, "RRB NTPC / Group D Guide", "Railway", 335, 420, "🚆", "#e8f0ff"),
  exam(206, "OSSC / OSSSC Odisha Exam Guide", "Odisha", 280, 350, "📗", "#e5f6ee"),
  exam(207, "OPSC OAS Prelims Handbook", "Odisha", 450, 550, "🎓", "#fde8d4"),
  exam(208, "UPSC Prelims GS Paper 1", "UPSC", 520, 650, "⚖️", "#f1e8ff"),
  exam(209, "NDA / CDS Defence Entrance Guide", "Defence", 410, 499, "🎖️", "#e3e8ff"),
  exam(210, "CTET / OTET Teaching Exam Guide", "Teaching", 299, 375, "👩‍🏫", "#ffe8ef"),
  exam(211, "Quantitative Aptitude – All Exams", "All Exams", 275, 340, "➗", "#e6f4ff"),
  exam(212, "Reasoning & GK – All Exams", "All Exams", 260, 325, "🧠", "#fff7d6"),

  // ---- Other categories ----
  item(1, "NCERT Mathematics", "Books", "Textbooks", "Class 10", 225, 250, "📘", "#fde8d4"),
  item(2, "Classmate Notebook", "Stationery", "Notebooks", "200 Pages", 60, 75, "📓", "#e3e8ff", 1, 20),
  item(3, "Flair Ball Pen", "Stationery", "Pens & Writing", "Pack of 10", 40, 50, "🖊️", "#e6f4ff", 1, 30),
  item(4, "Camlin Geometry Box", "Stationery", "Geometry & Drawing", "For Students", 75, 95, "📐", "#e0f7ef"),
  item(5, "A4 Copier Paper", "Print & Binding", "Paper", "500 Sheets", 230, 275, "📄", "#f1f1f1", 1, 5),
  item(6, "Class 10 Sample Paper", "Exam Materials", "Sample Papers", "CBSE", 120, 150, "📝", "#e6e9ff"),
  item(7, "Water Colour Set", "Art & Craft", "Colours & Paints", "12 Shades", 140, 180, "🎨", "#ffeede"),
  item(8, "Lab Practical Kit", "Lab Materials", "Practical Kits", "Class 11-12", 320, 400, "🧪", "#e5f6ee"),
  item(9, "Student Combo Pack", "Student Combos", "School Kits", "Bag + Stationery", 699, 899, "🎒", "#ffe8ef", 1, 5),
];
