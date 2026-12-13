import { useSearchParams, Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { CATEGORIES, catLink, getCategory } from "@/config/taxonomy";
import { off } from "@/utils/format";
import ProductListing from "@/components/product/ProductListing";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export default function Shop() {
  const { products } = useStore();
  const [sp, setSp] = useSearchParams();
  const cat = sp.get("cat");
  const sub = sp.get("sub");
  const q = (sp.get("q") || "").trim().toLowerCase();
  const offers = sp.get("offers");
  const catObj = cat ? getCategory(cat) : null;

  const items = products.filter(
    (p) =>
      (!cat || p.cat === cat) &&
      (!sub || p.sub === sub) &&
      (!q || `${p.name} ${p.author || ""} ${p.cat} ${p.sub} ${p.meta || ""}`.toLowerCase().includes(q)) &&
      (!offers || off(p) >= 15),
  );

  const set = (next) => setSp(next);
  const title = q ? `Results for “${sp.get("q")}”` : offers ? "Today's offers" : sub || cat || "All products";

  return (
    <main className="wrap">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shop", to: cat || q || offers ? "/shop" : undefined }, ...(cat ? [{ label: cat }] : [])]} />

      <div className="chips" role="tablist" aria-label="Filter by category">
        <button className={!cat ? "on" : ""} onClick={() => set({})}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.slug} className={cat === c.name ? "on" : ""} onClick={() => set({ cat: c.name })}>{c.icon} {c.name}</button>
        ))}
      </div>

      {catObj && (
        <div className="chips sub">
          <button className={!sub ? "on" : ""} onClick={() => set({ cat })}>All types</button>
          {catObj.subs.map((s) => (
            <button key={s.name} className={sub === s.name ? "on" : ""} onClick={() => set({ cat, sub: s.name })}>{s.name}</button>
          ))}
          <Link className="chip-link" to={catLink(cat, sub)}>Open {cat} page →</Link>
        </div>
      )}

      <ProductListing items={items} title={title} />
    </main>
  );
}
