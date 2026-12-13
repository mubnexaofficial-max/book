import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { CATEGORIES, catLink, shopLink } from "@/config/taxonomy";
import { FREE_DELIVERY, SHOP_NAME } from "@/config/env";
import { initials } from "@/utils/format";
import SearchBox from "./SearchBox";
import NotifBell from "@/components/notifications/NotifBell";

const Logo = () => (
  <Link to="/" className="logo" aria-label={`${SHOP_NAME} home`}>
    <span className="logo-mark">📖</span>
    <span className="logo-text">Books<i>Troupe</i></span>
  </Link>
);

function MegaMenu({ cat, onClose }) {
  const { products } = useStore();
  const count = (sub) => products.filter((p) => p.cat === cat.name && p.sub === sub).length;
  const featured = products.filter((p) => p.cat === cat.name).slice(0, 3);
  return (
    <div className="mega" onClick={onClose}>
      <div className="mega-in">
        <div className="mega-subs">
          <h4>{cat.icon} Browse {cat.name}</h4>
          <div className="mega-grid">
            {cat.subs.map((s) => (
              <Link key={s.name} to={catLink(cat.name, s.name)} className="mega-link">
                <span>{s.icon || "•"}</span>
                <b>{s.name}</b>
                <small>{count(s.name)}</small>
              </Link>
            ))}
          </div>
          <Link to={catLink(cat.name)} className="mega-all">View all {cat.name} →</Link>
        </div>
        {featured.length > 0 && (
          <div className="mega-feat">
            <h4>Popular now</h4>
            {featured.map((p) => (
              <Link key={p.id} to={`/product/${p.id}`} className="mega-prod">
                <img src={p.images[0]} alt="" />
                <span><b>{p.name}</b><small>{p.author || p.meta || p.sub}</small></span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Header() {
  const { cartCount, wish, user, openSell } = useStore();
  const loc = useLocation();
  const [open, setOpen] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef();

  useEffect(() => setOpen(null), [loc.pathname, loc.search]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const enter = (slug) => { clearTimeout(closeTimer.current); setOpen(slug); };
  const leave = () => { closeTimer.current = setTimeout(() => setOpen(null), 140); };

  return (
    <header className={"hdr" + (scrolled ? " scrolled" : "")}>
      <div className="topstrip">
        <div className="wrap">
          <span>🚚 Same-day delivery in Rayagada · Free above ₹{FREE_DELIVERY}</span>
          <span className="ts-right">
            <Link to="/shop?offers=1">🔥 Today's offers</Link>
          </span>
        </div>
      </div>

      <div className="hdr-main wrap">
        <Logo />
        <div className="hdr-search">
          <SearchBox />
        </div>
        <nav className="hdr-actions" aria-label="Account and cart">
          <NavLink to={user ? "/account" : "/login"} className="act act-user">
            {user ? <span className="avatar xs">{initials(user.name)}</span> : <span className="ic">👤</span>}
            <span className="lbl">{user ? user.name.split(" ")[0] : "Login"}</span>
          </NavLink>
          <button className="act act-sell" onClick={openSell} aria-label="Sell your book">
            <span className="ic">📖</span>
            <span className="lbl">Sell Book</span>
          </button>
          {user && <NotifBell />}
          <NavLink to="/wishlist" className="act">
            <span className="ic">♡</span>
            {wish.length > 0 && <em className="dot">{wish.length}</em>}
            <span className="lbl">Wishlist</span>
          </NavLink>
          <NavLink to="/cart" className="act">
            <span className="ic">🛒</span>
            {cartCount > 0 && <em className="dot">{cartCount}</em>}
            <span className="lbl">Cart</span>
          </NavLink>
        </nav>
      </div>

      {/* desktop category bar with mega-menu */}
      <nav className="catbar" aria-label="Categories" onMouseLeave={leave}>
        <div className="wrap catbar-in">
          {CATEGORIES.map((c) => (
            <div key={c.slug} className="catbar-item" onMouseEnter={() => enter(c.slug)}>
              <NavLink
                to={catLink(c.name)}
                className={"catbar-link" + (open === c.slug ? " open" : "")}
                aria-haspopup="true"
                aria-expanded={open === c.slug}
              >
                {c.name} <i>▾</i>
              </NavLink>
            </div>
          ))}
          {/* <button className="sell-cta" onMouseEnter={() => enter(null)} onClick={openSell}>📖 Sell Book <em>NEW</em></button> */}

          <Link to={shopLink()} className="catbar-link strong" onMouseEnter={() => enter(null)}>
            All products
          </Link>
        </div>
        {CATEGORIES.map((c) =>
          open === c.slug ? (
            <div key={c.slug} onMouseEnter={() => enter(c.slug)}>
              <MegaMenu cat={c} onClose={() => setOpen(null)} />
            </div>
          ) : null,
        )}
      </nav>

      {/* mobile: horizontal category chips (app style) */}
      <nav className="mchips" aria-label="Categories">
        <button className="mchip sell" onClick={openSell}>
          <span>📖</span>Sell Book
        </button>
        {CATEGORIES.map((c) => (
          <NavLink key={c.slug} to={catLink(c.name)} className="mchip">
            <span>{c.icon}</span>
            {c.name}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
