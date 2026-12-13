// Single place that reads .env values (Vite exposes only VITE_* variables).
const e = import.meta.env;

export const API_URL = (e.VITE_API_URL || "").trim().replace(/\/$/, "");
export const SHOP_NAME = e.VITE_SHOP_NAME || "BooksTroupe";
export const WA = e.VITE_WHATSAPP_NUMBER || "919999999999";
export const DELIVERY_PIN_PREFIX = e.VITE_DELIVERY_PIN_PREFIX || "7650";
export const FREE_DELIVERY = Number(e.VITE_FREE_DELIVERY || 499);
export const DELIVERY_FEE = 40;
export const ADMIN_DEMO = {
  user: e.VITE_DEMO_ADMIN_USER || "admin",
  pass: e.VITE_DEMO_ADMIN_PASS || "admin123",
};

// ---- QR / UPI payments (no payment gateway: customer scans your QR, then submits the transaction ID) ----
export const PAY = {
  qr: `${(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/")}images/payment-qr-card.jpg`,
  upi: e.VITE_UPI_ID || "9692277806@axl",
  name: e.VITE_UPI_NAME || "MR. RANJAN NAIK",
  windowSec: Number(e.VITE_PAY_WINDOW_SEC || 300), // QR stays open for 5 minutes
};
// Fee a seller pays to list a book. 0 = free listing (payment step is skipped).
export const SELL_FEE = Number(e.VITE_SELL_FEE || 0);
