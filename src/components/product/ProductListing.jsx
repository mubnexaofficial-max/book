import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import { off, ratingOf } from "@/utils/format";
import { useStore } from "@/store/StoreProvider";

const SORTS = [
  ["featured", "Featured"],
  ["lo", "Price: Low to High"],
  ["hi", "Price: High to Low"],
  ["rated", "Top rated"],
  ["disc", "Biggest discount"],
];

// Sort / filter toolbar + responsive grid. Filters open as a bottom sheet on phones.
export default function ProductListing({ items, title, count = true }) {
  const { reviews } = useStore();
  const [sort, setSort] = useState("featured");
  const [inStock, setInStock] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [max, setMax] = useState("");
  const [sheet, setSheet] = useState(false);

  const list = useMemo(() => {
    let l = items.filter((p) => (!inStock || p.stock > 0) && (!max || p.price <= +max));
    if (minRating) l = l.filter((p) => ratingOf(reviews, p.id).avg >= minRating);
    const s = [...l];
    if (sort === "lo") s.sort((a, b) => a.price - b.price);
    if (sort === "hi") s.sort((a, b) => b.price - a.price);
    if (sort === "rated") s.sort((a, b) => ratingOf(reviews, b.id).avg - ratingOf(reviews, a.id).avg);
    if (sort === "disc") s.sort((a, b) => off(b) - off(a));
    return s;
  }, [items, sort, inStock, minRating, max, reviews]);

  const active = (inStock ? 1 : 0) + (minRating ? 1 : 0) + (max ? 1 : 0);
  const reset = () => { setInStock(false); setMinRating(0); setMax(""); };

  const filters = (
    <div className="filters">
      <label className="fl">
        <span>Max price</span>
        <select value={max} onChange={(e) => setMax(e.target.value)}>
          <option value="">Any price</option>
          {[100, 250, 500, 1000].map((v) => <option key={v} value={v}>Under ₹{v}</option>)}
        </select>
      </label>
      <label className="fl">
        <span>Customer rating</span>
        <select value={minRating} onChange={(e) => setMinRating(+e.target.value)}>
          <option value={0}>All ratings</option>
          <option value={4}>4 ★ & above</option>
          <option value={3}>3 ★ & above</option>
        </select>
      </label>
      <label className="fl check">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
        <span>In stock only</span>
      </label>
      {active > 0 && <button className="lnk" onClick={reset}>Clear filters</button>}
    </div>
  );

  return (
    <section className="listing">
      <div className="listing-bar">
        <h2>{title} {count && <small>({list.length})</small>}</h2>
        <div className="listing-ctl">
          <button className="btn sm ghost only-m" onClick={() => setSheet(true)}>⚙ Filters{active ? ` (${active})` : ""}</button>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>
      <div className="listing-filters only-d">{filters}</div>

      {sheet && (
        <div className="sheet-bg" onClick={() => setSheet(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Filters">
            <div className="sheet-grab" />
            <h3>Filters</h3>
            {filters}
            <button className="btn big" onClick={() => setSheet(false)}>Show {list.length} results</button>
          </div>
        </div>
      )}

      {list.length ? (
        <div className="pgrid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <EmptyState icon="🔎" title="Nothing matches" text="Try removing a filter or searching for something else." action={{ to: "/shop", label: "Browse everything" }} />
      )}
    </section>
  );
}
