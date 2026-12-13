import ProductCard from "./ProductCard";

// Horizontal swipe row on mobile, wraps to a grid on large screens when `grid` is set.
export default function ProductShelf({ items, grid = false }) {
  if (!items.length) return null;
  return (
    <div className={grid ? "pgrid" : "shelf"}>
      {items.map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}
