import { Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { catLink } from "@/config/taxonomy";

// "All book types" tiles – shows every sub-category of a category with live product counts.
export default function SubcategoryTiles({ cat, active }) {
  const { products } = useStore();
  const inCat = products.filter((p) => p.cat === cat.name);
  return (
    <div className="subtiles" role="list">
      <Link to={catLink(cat.name)} role="listitem" className={"subtile" + (!active ? " on" : "")}>
        <span className="st-ic">{cat.icon}</span>
        <span className="st-t"><b>All {cat.name}</b><small>{inCat.length} items</small></span>
      </Link>
      {cat.subs.map((s) => {
        const n = inCat.filter((p) => p.sub === s.name).length;
        return (
          <Link key={s.name} to={catLink(cat.name, s.name)} role="listitem" className={"subtile" + (active === s.name ? " on" : "") + (n ? "" : " empty")}>
            <span className="st-ic">{s.icon || cat.icon}</span>
            <span className="st-t"><b>{s.name}</b><small>{n ? `${n} item${n > 1 ? "s" : ""}` : "Coming soon"}</small></span>
          </Link>
        );
      })}
    </div>
  );
}
