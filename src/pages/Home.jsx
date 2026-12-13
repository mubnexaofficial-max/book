import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { CATEGORIES, EXAMS, catLink } from "@/config/taxonomy";
import { HERO_SLIDES, PROMOS, TRUST, waLink } from "@/config/site";
import { img } from "@/config/seed";
import SectionHead from "@/components/ui/SectionHead";
import Stars from "@/components/ui/Stars";
import ProductShelf from "@/components/product/ProductShelf";
import SubcategoryTiles from "@/components/product/SubcategoryTiles";
import { initials } from "@/utils/format";

function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % HERO_SLIDES.length), 5500);
    return () => clearInterval(t);
  }, [paused]);
  const s = HERO_SLIDES[i];
  return (
    <section className="hero" style={{ background: s.gradient }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero-copy" key={s.id}>
        <span className="hero-pill">{s.pill}</span>
        <h1>{s.title}</h1>
        <p>{s.text}</p>
        <Link to={s.cta.to} className="hero-btn">{s.cta.label} →</Link>
      </div>
      <div className="hero-art" aria-hidden key={s.id + "a"}>
        <img className="c2" src={img(s.cover2)} alt="" />
        <img className="c1" src={img(s.cover)} alt="" />
      </div>
      <div className="hero-dots">
        {HERO_SLIDES.map((x, k) => (
          <button key={x.id} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { products, reviews } = useStore();
  const books = CATEGORIES[0];
  const monthTop = products.filter((p) => p.monthTop || p.best).slice(0, 10);
  const viral = products.filter((p) => p.viral).concat(products.filter((p) => p.best && !p.viral)).slice(0, 10);
  const fresh = [...products].sort((a, b) => b.id - a.id).slice(0, 10);
  const loved = reviews.filter((r) => r.show !== false && r.stars >= 4 && r.text).slice(0, 3);

  return (
    <main className="wrap home">
      <Hero />

      {/* categories */}
      <section aria-label="Shop by category" className="cat-tiles">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} to={catLink(c.name)} className={`cat-tile tone-${c.tone}`}>
            <span className="ct-ic">{c.icon}</span>
            <b>{c.name}</b>
            <small>{c.subs.length} types</small>
          </Link>
        ))}
      </section>

      <section className="trust" aria-label="Store guarantees">
        {TRUST.map((t) => (
          <div key={t.title}><span>{t.icon}</span><p><b>{t.title}</b><small>{t.text}</small></p></div>
        ))}
      </section>

      {/* every book type */}
      <SectionHead eyebrow="📚 BOOKSHELF" title="Browse every book type" to={catLink("Books")} cta="All books →" />
      <SubcategoryTiles cat={books} />

      <SectionHead eyebrow="DECEMBER CHARTBUSTERS" title="This month's top selling" to="/shop" />
      <ProductShelf items={monthTop} />

      {/* exam corner */}
      <section className="exam" aria-label="Competitive exams">
        <div className="exam-head">
          <div>
            <span className="eyebrow light">🏆 PREPARE · PRACTICE · PASS</span>
            <h2>Competitive Exam Corner</h2>
            <p>Guides, practice sets and previous papers for SSC and every major government exam.</p>
          </div>
          <Link to={catLink("Competitive Exams")} className="hero-btn sm">All exam books →</Link>
        </div>
        <div className="exam-grid">
          {EXAMS.map(([n, e, s]) => (
            <Link key={n} className="exam-tile" to={catLink("Competitive Exams", n)}>
              <span>{e}</span><b>{n}</b><small>{s}</small>
            </Link>
          ))}
        </div>
      </section>

      <SectionHead eyebrow="🔥 FAST-MOVING PICKS" title="Viral top selling" to="/shop" />
      <ProductShelf items={viral} />

      <section className="promos" aria-label="Services">
        {PROMOS.map((p) => {
          const body = (
            <>
              <div>
                <span className="chip-s">{p.chip}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <span className="promo-cta">{p.cta}</span>
              </div>
              <span className="promo-emoji" aria-hidden>{p.emoji}</span>
            </>
          );
          return p.wa ? (
            <a key={p.id} className={`promo tone-${p.tone}`} href={waLink(p.wa)} target="_blank" rel="noreferrer">{body}</a>
          ) : (
            <Link key={p.id} className={`promo tone-${p.tone}`} to={p.to}>{body}</Link>
          );
        })}
      </section>

      <SectionHead eyebrow="✨ JUST IN" title="New arrivals" to="/shop" />
      <ProductShelf items={fresh} />

      {loved.length > 0 && (
        <>
          <SectionHead eyebrow="💬 READER LOVE" title="What our readers say" />
          <div className="loved">
            {loved.map((r) => {
              const p = products.find((x) => x.id === r.pid);
              return (
                <Link key={r.id} to={`/product/${r.pid}#reviews`} className="loved-card">
                  <Stars value={r.stars} size={16} />
                  <p>“{r.text.length > 140 ? r.text.slice(0, 140) + "…" : r.text}”</p>
                  <div><span className="avatar sm">{initials(r.name)}</span><span><b>{r.name}</b><small>on {p?.name}</small></span></div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
