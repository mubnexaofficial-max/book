import { useEffect } from "react";
import { createPortal } from "react-dom";

// Accessible modal: Esc to close, locks page scroll, bottom-sheet on phones, centred card on desktop.
export default function Modal({ title, sub, onClose, children, footer, size = "md", locked = false, z = 0 }) {
  useEffect(() => {
    const on = (e) => e.key === "Escape" && !locked && onClose?.();
    document.addEventListener("keydown", on);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", on);
      document.body.style.overflow = prev;
    };
  }, [onClose, locked]);

  return createPortal(
    <div className="modal-bg" style={z ? { zIndex: 300 + z } : undefined} onMouseDown={(e) => e.target === e.currentTarget && !locked && onClose?.()}>
      <div className={"modal " + size} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-h">
          <div>
            <h2>{title}</h2>
            {sub && <small>{sub}</small>}
          </div>
          {onClose && <button className="modal-x" onClick={onClose} aria-label="Close">✕</button>}
        </div>
        <div className="modal-b">{children}</div>
        {footer && <div className="modal-f">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
