export const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
export const off = (p) => (p.mrp > 0 ? Math.round((1 - p.price / p.mrp) * 100) : 0);
export const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "U";
// Accepts ISO strings and legacy "dd/mm/yyyy" dates saved by older versions.
const toDate = (d) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(d));
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : new Date(d);
};
export const fmtDate = (d) => {
  const x = toDate(d);
  return isNaN(x) ? "" : x.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
export const fmtDateTime = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-");

// Only visible reviews count towards ratings.
export const ratingOf = (reviews, pid) => {
  const r = reviews.filter((x) => x.pid === pid && x.show !== false);
  const n = r.length;
  const avg = n ? r.reduce((s, x) => s + x.stars, 0) / n : 0;
  const dist = [5, 4, 3, 2, 1].map((s) => r.filter((x) => x.stars === s).length);
  return { n, avg, dist, list: r };
};

export const timeAgo = (d) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  if (s < 604800) return `${Math.floor(s / 86400)} d ago`;
  return fmtDate(d);
};
// UPI reference (UTR) numbers are 12 digits; some apps show 12-22 letters/digits.
export const validTxn = (t) => /^[A-Za-z0-9]{12,22}$/.test(String(t).trim());
