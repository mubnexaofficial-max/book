// Static brand / marketing copy – edit here, not inside components.
import { WA } from "./env";

export const waLink = (text) =>
  `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

export const TRUST = [
  { icon: "🚚", title: "Same-day delivery", text: "Across Rayagada town" },
  { icon: "✅", title: "100% original", text: "Genuine books & brands" },
  { icon: "↩️", title: "7-day returns", text: "Easy, no-fuss returns" },
  { icon: "💬", title: "WhatsApp support", text: "Mon–Sat, 9 am – 8 pm" },
];

export const HERO_SLIDES = [
  {
    id: "odia",
    pill: "ODIA BESTSELLERS",
    title: "Stories that feel like home",
    text: "Fresh Odia literature, novels and devotional reads – straight to your door.",
    cta: { label: "Explore Odia books", to: "/category/books" },
    cover: "katha-nilashailara.jpg",
    cover2: "bhija-shrabani.jpg",
    gradient: "linear-gradient(135deg,#0b1160 0%,#2a2fa8 100%)",
  },
  {
    id: "exam",
    pill: "COMPETITIVE EXAMS",
    title: "Crack SSC, Banking & OSSC",
    text: "Guides, practice sets and previous papers for every major government exam.",
    cta: { label: "Open Exam Corner", to: "/category/competitive-exams" },
    cover: "educart-cbse-class9-maths.jpg",
    cover2: "swati-lagna.jpg",
    gradient: "linear-gradient(135deg,#7c2d12 0%,#ea580c 100%)",
  },
  {
    id: "school",
    pill: "BACK TO SCHOOL",
    title: "Everything for the new term",
    text: "Notebooks, geometry boxes, sample papers and student combos at student prices.",
    cta: { label: "Shop stationery", to: "/category/stationery" },
    cover: "phalguni.jpg",
    cover2: "batighara.jpg",
    gradient: "linear-gradient(135deg,#064e3b 0%,#0f9d77 100%)",
  },
];

export const PROMOS = [
  { id: "combo", chip: "VALUE BUNDLES", title: "Student Combo Packs", text: "Everything for the term in one curated box.", cta: "Shop combos →", to: "/category/student-combos", emoji: "🎒", tone: "indigo" },
  { id: "bulk", chip: "WHATSAPP DESK", title: "School & College Bulk Orders", text: "Special institutional slabs & custom notebook supply.", cta: "Get instant quote →", wa: "Hi BooksTroupe, I want a bulk order quote.", emoji: "🎓", tone: "green" },
  { id: "print", chip: "EXPRESS SERVICE", title: "Print & Binding Studio", text: "Project reports, spiral binding, lamination & notes print.", cta: "Order print →", to: "/category/print-binding", emoji: "🖨️", tone: "orange" },
];
