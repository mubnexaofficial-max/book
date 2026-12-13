// Read-only star display with partial fill (e.g. 4.3 shows 4 full + 30% star).
export default function Stars({ value = 0, size = 16, label = true }) {
  const pct = Math.max(0, Math.min(5, value)) / 5 * 100;
  return (
    <span
      className="stars"
      style={{ "--size": `${size}px`, "--pct": `${pct}%` }}
      role={label ? "img" : undefined}
      aria-label={label ? `${value.toFixed(1)} out of 5 stars` : undefined}
      aria-hidden={label ? undefined : true}
    >
      <span className="stars-bg">★★★★★</span>
      <span className="stars-fg">★★★★★</span>
    </span>
  );
}
