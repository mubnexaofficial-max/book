import { Link } from "react-router-dom";
import { img } from "@/config/seed";

const COVERS = ["katha-nilashailara.jpg", "bhija-shrabani.jpg", "jhara-shephali.jpg", "swati-lagna.jpg"];

export default function AuthShell({ title, sub, alt, children, admin }) {
  return (
    <main className={"auth" + (admin ? " admin" : "")}>
      <section className="auth-art">
        <Link to="/" className="logo light"><span className="logo-mark">📖</span><span className="logo-text">Books<i>Troupe</i></span></Link>
        <h1>{admin ? "Run your store with ease." : "Every book you love, one tap away."}</h1>
        <p>{admin ? "Manage orders, products and reviews from one secure dashboard." : "Odia literature, CBSE guides, stationery & more – delivered same-day in Rayagada."}</p>
        <div className="auth-covers">{COVERS.map((c, i) => <img key={c} src={img(c)} alt="" style={{ "--i": i }} />)}</div>
        <ul><li>✔ 100% original products</li><li>✔ Same-day delivery</li><li>✔ 7-day easy returns</li></ul>
      </section>
      <section className="auth-form">
        <div className="auth-box">
          <Link to="/" className="auth-back">← Back to store</Link>
          <div className="auth-ic">{admin ? "🛡️" : "📖"}</div>
          <h2>{title}</h2>
          {sub && <p className="auth-sub">{sub}</p>}
          {children}
          {alt && <p className="alt">{alt}</p>}
        </div>
      </section>
    </main>
  );
}
