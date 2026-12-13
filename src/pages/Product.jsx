import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { inr, off, ratingOf } from "@/utils/format";
import { DELIVERY_PIN_PREFIX, FREE_DELIVERY } from "@/config/env";
import { catLink } from "@/config/taxonomy";
import { waLink } from "@/config/site";
import Stars from "@/components/ui/Stars";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionHead from "@/components/ui/SectionHead";
import ProductGallery from "@/components/product/ProductGallery";
import ProductShelf from "@/components/product/ProductShelf";
import ReviewSection from "@/components/product/ReviewSection";
import NotFound from "./NotFound";

export default function Product() {
  const { id } = useParams();
  const { products, reviews, addCart, wish, toggleWish, say } = useStore();
  const p = products.find((x) => x.id === +id);

  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("desc");
  const [pin, setPin] = useState("");
  const [pm, setPm] = useState(null);

  useEffect(() => { if (p) { setQty(p.min || 1); setTab("desc"); setPm(null); } }, [p?.id]); // eslint-disable-line
  // deep link to #reviews (e.g. from home page review cards)
  useEffect(() => {
    if (window.location.hash === "#reviews") setTimeout(() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" }), 250);
  }, [id]);

  if (!p) return <NotFound />;

  const r = ratingOf(reviews, p.id);
  const d = off(p);
  const out = p.stock <= 0;
  const liked = wish.includes(p.id);
  const related = products.filter((x) => x.id !== p.id && x.cat === p.cat);
  const relatedSorted = [...related.filter((x) => x.sub === p.sub), ...related.filter((x) => x.sub !== p.sub)].slice(0, 10);
  const specs = [
    ["Category", p.cat], ["Type", p.sub], p.author && ["Author / Brand", p.author], p.lang && ["Language", p.lang],
    p.meta && ["Details", p.meta], p.used && ["Condition", `Pre-owned · ${p.condition}`], p.edition && ["Edition", p.edition], ["Min / Max per order", `${p.min} / ${p.max}`], ["Availability", out ? "Out of stock" : p.stock <= 10 ? `Only ${p.stock} left` : "In stock"],
  ].filter(Boolean);

  const step = (n) => setQty(Math.max(p.min, Math.min(p.max, p.stock, qty + n)));
  const checkPin = (e) => {
    e.preventDefault();
    const v = pin.trim();
    if (!/^[0-9]{6}$/.test(v)) return setPm({ t: "err", m: "Enter a valid 6-digit PIN code (e.g. 765001)" });
    setPm(v.startsWith(DELIVERY_PIN_PREFIX)
      ? { t: "ok", m: "Same-day express delivery available in your area!" }
      : { t: "info", m: "Outside Rayagada town – courier dispatch confirmed on WhatsApp." });
  };
  const share = async () => {
    const data = { title: p.name, text: `${p.name} – ${inr(p.price)} at BooksTroupe`, url: window.location.href };
    try { navigator.share ? await navigator.share(data) : (await navigator.clipboard.writeText(data.url), say("Link copied")); } catch { /* cancelled */ }
  };

  return (
    <main className="wrap pdp">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: p.cat, to: catLink(p.cat) }, { label: p.sub, to: catLink(p.cat, p.sub) }, { label: p.name }]} />

      <div className="pdp-grid">
        <ProductGallery images={p.images} name={p.name} />

        <div className="pdp-info">
          <Link to={catLink(p.cat, p.sub)} className="tag">{p.sub}</Link>{p.used && <span className="tag used-tag">♻️ Pre-owned · {p.condition}</span>}
          <h1>{p.name}</h1>
          {p.author && <p className="by">by <b>{p.author}</b>{p.lang ? ` · ${p.lang}` : ""}</p>}

          <a href="#reviews" className="rate-row" onClick={() => setTab("desc")}>
            {r.n ? <span className="rate-pill big">{r.avg.toFixed(1)} ★</span> : null}
            <Stars value={r.avg} size={18} />
            <span>{r.n ? `${r.n} rating${r.n > 1 ? "s" : ""}` : "Be the first to rate"}</span>
          </a>

          <div className="pdp-price">
            <b>{inr(p.price)}</b>
            {p.mrp > p.price && <><s>{inr(p.mrp)}</s><span className="save">{d}% off</span></>}
          </div>
          {p.mrp > p.price && <p className="save-line">You save {inr(p.mrp - p.price)} · inclusive of all taxes</p>}

          <p className={"stock " + (out ? "out" : p.stock <= 10 ? "low" : "ok")}>
            {out ? "Out of stock" : p.stock <= 10 ? `Hurry – only ${p.stock} left` : "✔ In stock"}
          </p>

          <div className="buy-row">
            <div className="qty" aria-label="Quantity">
              <button onClick={() => step(-1)} aria-label="Decrease">−</button>
              <span>{qty}</span>
              <button onClick={() => step(1)} aria-label="Increase">+</button>
            </div>
            <button className="btn big" disabled={out} onClick={() => addCart(p.id, qty)}>🛒 Add to cart</button>
            <button className={"icon-btn" + (liked ? " on" : "")} onClick={() => toggleWish(p.id)} aria-label="Wishlist" aria-pressed={liked}>{liked ? "♥" : "♡"}</button>
            <button className="icon-btn only-d" onClick={share} aria-label="Share">⤴</button>
          </div>
          <small className="mm">Min {p.min} · Max {p.max} per order</small>

          <form className="pin" onSubmit={checkPin}>
            <label htmlFor="pin">📍 Check delivery</label>
            <div><input id="pin" inputMode="numeric" maxLength={6} placeholder="Enter PIN code" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} /><button className="btn sm">Check</button></div>
            {pm && <p className={"pin-msg " + pm.t}>{pm.m}</p>}
          </form>

          <ul className="perks">
            <li>🚚 Free delivery above ₹{FREE_DELIVERY}</li>
            <li>↩️ 7-day easy returns</li>
            <li>✅ 100% original</li>
          </ul>
          <a className="btn wa" href={waLink(`Hi BooksTroupe, I want to enquire about ${p.name} (${p.sub}) – ${inr(p.price)}`)} target="_blank" rel="noreferrer">💬 Enquire on WhatsApp</a>
        </div>
      </div>

      <div className="tabsx" role="tablist">
        <button role="tab" aria-selected={tab === "desc"} className={tab === "desc" ? "on" : ""} onClick={() => setTab("desc")}>Description</button>
        <button role="tab" aria-selected={tab === "spec"} className={tab === "spec" ? "on" : ""} onClick={() => setTab("spec")}>Specifications</button>
      </div>
      <div className="tabpanel box">
        {tab === "desc" ? <p>{p.desc}</p> : (
          <dl className="specs">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        )}
      </div>

      <ReviewSection product={p} />

      {relatedSorted.length > 0 && (
        <>
          <SectionHead eyebrow="YOU MAY ALSO LIKE" title={`More in ${p.cat}`} to={catLink(p.cat)} />
          <ProductShelf items={relatedSorted} />
        </>
      )}

      {/* app-style sticky buy bar (phones) */}
      <div className="buybar">
        <div><b>{inr(p.price)}</b>{p.mrp > p.price && <s>{inr(p.mrp)}</s>}</div>
        <button className="btn" disabled={out} onClick={() => addCart(p.id, qty)}>{out ? "Out of stock" : "Add to cart"}</button>
      </div>
    </main>
  );
}
