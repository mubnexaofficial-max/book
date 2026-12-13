import { useState } from "react";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Accessible, touch-friendly 1–5 star picker (radiogroup with arrow-key support).
export default function StarRatingInput({ value, onChange, size = 38 }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  const onKey = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onChange(Math.min(5, (value || 0) + 1)); }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onChange(Math.max(1, (value || 2) - 1)); }
  };

  return (
    <div className="rate-input">
      <div
        className="rate-stars"
        role="radiogroup"
        aria-label="Your rating"
        onKeyDown={onKey}
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} star${i > 1 ? "s" : ""} – ${LABELS[i]}`}
            tabIndex={value === i || (!value && i === 1) ? 0 : -1}
            className={"rate-star" + (i <= shown ? " on" : "")}
            style={{ fontSize: size }}
            onMouseEnter={() => setHover(i)}
            onClick={() => onChange(i)}
          >
            ★
          </button>
        ))}
      </div>
      <span className={"rate-label" + (shown ? " on" : "")}>
        {shown ? `${shown}/5 · ${LABELS[shown]}` : "Tap a star to rate"}
      </span>
    </div>
  );
}
