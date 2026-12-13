import { Link } from "react-router-dom";
import { WA } from "@/config/env";
import { CATEGORIES, catLink } from "@/config/taxonomy";

export default function Footer() {
  return (
    <footer className="ft">
      <div className="wrap fgrid">
        <div>
          <Link to="/" className="logo light"><span className="logo-mark">📖</span><span className="logo-text">Books<i>Troupe</i></span></Link>
          <p>Your one-stop shop for books, stationery, exam materials and print services in Rayagada. Original products, student-friendly prices.</p>
        </div>
        <div>
          <h5>Quick links</h5>
          <Link to="/shop">All products</Link>
          <Link to="/shop?offers=1">Offers</Link>
          <Link to="/cart">My cart</Link>
          <Link to="/wishlist">My wishlist</Link>
          <Link to="/account">My account</Link>
        </div>
        <div>
          <h5>Categories</h5>
          {CATEGORIES.map((c) => <Link key={c.slug} to={catLink(c.name)}>{c.name}</Link>)}
        </div>
        <div>
          <h5>Contact us</h5>
          <span>📍 Rayagada, Odisha</span>
          <a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">💬 WhatsApp +{WA}</a>
          <span>🕘 Mon–Sat, 9 am – 8 pm</span>
          <span>🚚 Same-day delivery in Rayagada</span>
        </div>
      </div>
      <div className="fbar wrap">
        <span>© {new Date().getFullYear()} BooksTroupe. All rights reserved.</span>
        <span>Secure payments · 7-day returns · 100% original</span>
        {/* <Link to="/admin/login">Admin</Link> */}
      </div>
    </footer>
  );
}
