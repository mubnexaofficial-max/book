import { useRef, useState } from "react";

// Swipeable gallery on mobile, thumbnails + hover zoom on desktop, tap for full-screen.
export default function ProductGallery({ images, name }) {
  const [i, setI] = useState(0);
  const [origin, setOrigin] = useState(null);
  const [open, setOpen] = useState(false);
  const touch = useRef(null);

  const go = (n) => setI((n + images.length) % images.length);
  const onTouchStart = (e) => { touch.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    if (Math.abs(dx) > 40 && images.length > 1) go(i + (dx < 0 ? 1 : -1));
    touch.current = null;
  };
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="gallery">
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((m, k) => (
            <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Image ${k + 1}`}>
              <img src={m} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="stage" onMouseMove={onMove} onMouseLeave={() => setOrigin(null)} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <img
          src={images[i]}
          alt={name}
          style={origin ? { transform: "scale(2.2)", transformOrigin: origin } : undefined}
          onClick={() => setOpen(true)}
        />
        {images.length > 1 && (
          <div className="dots" aria-hidden>
            {images.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}
          </div>
        )}
        <span className="hint">Tap to enlarge</span>
      </div>
      {open && (
        <div className="lightbox" onClick={() => setOpen(false)} role="dialog" aria-label="Image preview">
          <img src={images[i]} alt={name} />
          <button aria-label="Close preview">✕</button>
        </div>
      )}
    </div>
  );
}
