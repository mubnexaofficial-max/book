import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { CATEGORIES, catLink } from "@/config/taxonomy";
import { inr } from "@/utils/format";

export default function SearchBox({ autoFocus = false }) {
  const { products } = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = useState(() => new URLSearchParams(loc.search).get("q") || "");
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const h = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", h);
    document.addEventListener("touchstart", h);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("touchstart", h); };
  }, []);
  useEffect(() => setOpen(false), [loc.pathname, loc.search]);

  const term = q.trim().toLowerCase();
  const hits = useMemo(
    () =>
      term.length < 2
        ? []
        : products.filter((p) => `${p.name} ${p.author || ""} ${p.cat} ${p.sub}`.toLowerCase().includes(term)).slice(0, 5),
    [products, term],
  );
  const cats = useMemo(
    () => (term.length < 2 ? [] : CATEGORIES.filter((c) => c.name.toLowerCase().includes(term) || c.subs.some((s) => s.name.toLowerCase().includes(term))).slice(0, 3)),
    [term],
  );

  const submit = (e) => {
    e.preventDefault();
    if (!term) return;
    setOpen(false);
    nav(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="search" ref={box}>
      <form onSubmit={submit} role="search">
        <span className="search-ic" aria-hidden>🔍</span>
        <input
          type="search"
          enterKeyHint="search"
          autoFocus={autoFocus}
          placeholder="Search books, authors, exams, stationery…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          aria-label="Search"
        />
        <button className="search-go" aria-label="Search">Search</button>
      </form>
      {open && (hits.length > 0 || cats.length > 0) && (
        <div className="suggest">
          {cats.map((c) => (
            <Link key={c.slug} to={catLink(c.name)} className="sg-cat"><span>{c.icon}</span> {c.name} <em>Category</em></Link>
          ))}
          {hits.map((p) => (
            <Link key={p.id} to={`/product/${p.id}`} className="sg-item">
              <img src={p.images[0]} alt="" />
              <span><b>{p.name}</b><small>{p.author || p.sub}</small></span>
              <em>{inr(p.price)}</em>
            </Link>
          ))}
          <Link to={`/shop?q=${encodeURIComponent(q.trim())}`} className="sg-all">See all results for “{q.trim()}” →</Link>
        </div>
      )}
    </div>
  );
}
