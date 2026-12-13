import { useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES, catLink } from "@/config/taxonomy";
import { useStore } from "@/store/StoreProvider";

// Mobile "Categories" tab: accordion of every category with all its types.
export default function Categories() {
  const { products } = useStore();
  const [open, setOpen] = useState(CATEGORIES[0].slug);
  return (
    <main className="wrap">
      <div className="page-title"><h1>Categories</h1><p>Pick a category, then a type.</p></div>
      <div className="acc-list">
        {CATEGORIES.map((c) => {
          const n = products.filter((p) => p.cat === c.name).length;
          const isOpen = open === c.slug;
          return (
            <div key={c.slug} className={"acc-cat" + (isOpen ? " open" : "")}>
              <button className="acc-cat-h" onClick={() => setOpen(isOpen ? null : c.slug)} aria-expanded={isOpen}>
                <span className={`ic tone-${c.tone}`}>{c.icon}</span>
                <span><b>{c.name}</b><small>{n} items · {c.subs.length} types</small></span>
                <i>▾</i>
              </button>
              {isOpen && (
                <div className="acc-cat-b">
                  <Link to={catLink(c.name)} className="acc-all">View all {c.name} →</Link>
                  <div className="acc-subs">
                    {c.subs.map((s) => (
                      <Link key={s.name} to={catLink(c.name, s.name)}><span>{s.icon || "•"}</span>{s.name}</Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
