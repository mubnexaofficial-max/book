import { Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { inr, off, ratingOf } from "@/utils/format";
import Stars from "@/components/ui/Stars";

export default function ProductCard({ p }) {
  const { reviews, addCart, wish, toggleWish } = useStore();
  const r = ratingOf(reviews, p.id);
  const liked = wish.includes(p.id);
  const d = off(p);
  const out = p.stock <= 0;

  return (
    <article className="pcard">
      <div className="pcard-img">
        <Link to={`/product/${p.id}`} aria-label={p.name}>
          <img src={p.images[0]} alt={p.name} loading="lazy" />
        </Link>
        {d > 0 && !out && <span className="badge-off">{d}% OFF</span>}
        {out && <span className="badge-out">Out of stock</span>}
        {p.used && !out && <span className="badge-used">Pre-owned</span>}
        <button
          className={"heart" + (liked ? " on" : "")}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={liked}
          onClick={() => toggleWish(p.id)}
        >
          {liked ? "♥" : "♡"}
        </button>
      </div>
      <Link to={`/product/${p.id}`} className="pcard-body">
        <small className="pcard-cat">{p.sub}</small>
        <h3>{p.name}</h3>
        <span className="pcard-by">{p.author || p.meta || p.cat}</span>
      </Link>
      <div className="pcard-rate">
        {r.n ? (
          <>
            <span className="rate-pill">{r.avg.toFixed(1)} ★</span>
            <small>({r.n})</small>
          </>
        ) : (
          <>
            <Stars value={0} size={13} label={false} />
            <small>No reviews</small>
          </>
        )}
      </div>
      <div className="pcard-foot">
        <div className="price">
          <b>{inr(p.price)}</b>
          {p.mrp > p.price && <s>{inr(p.mrp)}</s>}
        </div>
        <button className="add-btn" disabled={out} onClick={() => addCart(p.id, p.min)} aria-label={`Add ${p.name} to cart`}>
          <span>Add</span>
          <i aria-hidden>＋</i>
        </button>
      </div>
    </article>
  );
}
