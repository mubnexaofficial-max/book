import { Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { inr, ratingOf } from "@/utils/format";

export default function Dashboard() {
  const { orders, products, reviews, listings } = useStore();
  const payPend = orders.filter((o) => o.payment?.status === "Pending").length + listings.filter((l) => l.payment?.status === "Pending").length;
  const sellPend = listings.filter((l) => l.status === "Pending").length;
  const ok = orders.filter((o) => o.status !== "Cancelled");
  const revenue = ok.reduce((s, o) => s + o.total, 0);
  const aov = ok.length ? revenue / ok.length : 0;

  const days = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const k = d.toDateString();
    return { l: d.toLocaleDateString("en-IN", { weekday: "short" }), v: ok.filter((o) => new Date(o.created).toDateString() === k).reduce((s, o) => s + o.total, 0) };
  });
  const mx = Math.max(1, ...days.map((d) => d.v));
  const week = days.reduce((s, d) => s + d.v, 0);

  const sold = {};
  ok.forEach((o) => o.items.forEach((i) => (sold[i.name] = (sold[i.name] || 0) + i.qty)));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const low = products.filter((p) => p.stock <= 10).sort((a, b) => a.stock - b.stock).slice(0, 6);
  const visible = reviews.filter((r) => r.show !== false);
  const avg = visible.length ? visible.reduce((s, r) => s + r.stars, 0) / visible.length : 0;
  const recent = reviews.slice(0, 4);

  const stats = [
    ["💰", "Revenue", inr(revenue), `${inr(Math.round(aov))} avg. order`, "indigo"],
    ["🆕", "New orders", orders.filter((o) => o.status === "New").length, `${orders.length} total`, "orange"],
    ["📚", "Products", products.length, `${low.length} low stock`, "green"],
    ["⭐", "Avg. rating", avg ? avg.toFixed(1) : "–", `${visible.length} reviews`, "amber"],
  ];

  return (
    <>
      <div className="stats">
        {stats.map(([ic, l, v, sub, tone]) => (
          <div className={`stat tone-${tone}`} key={l}><span className="si">{ic}</span><small>{l}</small><h3>{v}</h3><em>{sub}</em></div>
        ))}
      </div>

      {(payPend > 0 || sellPend > 0) && (
        <div className="box attn">
          <div className="box-h"><h3>⚡ Needs your action</h3></div>
          {payPend > 0 && <p className="rowp"><span>💳 {payPend} payment{payPend > 1 ? "s" : ""} waiting for verification</span><Link to="/admin/orders">Verify →</Link></p>}
          {sellPend > 0 && <p className="rowp"><span>📖 {sellPend} sell request{sellPend > 1 ? "s" : ""} waiting for approval</span><Link to="/admin/listings">Review →</Link></p>}
        </div>
      )}

      <div className="dgrid">
        <div className="box">
          <div className="box-h"><h3>Sales · last 7 days</h3><b>{inr(week)}</b></div>
          <div className="bars">
            {days.map((d) => (
              <div key={d.l}><span>{d.v ? inr(d.v) : ""}</span><i style={{ height: Math.max(4, (d.v / mx) * 100) + "%" }} title={inr(d.v)} /><small>{d.l}</small></div>
            ))}
          </div>
        </div>

        <div className="box">
          <div className="box-h"><h3>Top sellers</h3></div>
          {top.length ? top.map(([n, q], i) => <p className="rowp" key={n}><span><em className="rank">{i + 1}</em>{n}</span><b>{q} sold</b></p>) : <small className="muted">No sales yet.</small>}
        </div>

        <div className="box">
          <div className="box-h"><h3>Low stock</h3><Link to="/admin/products">Manage →</Link></div>
          {low.length ? low.map((p) => <p className="rowp" key={p.id}><span>{p.name}</span><b className={p.stock === 0 ? "bad" : "warnx"}>{p.stock} left</b></p>) : <small className="muted">All products well stocked.</small>}
        </div>

        <div className="box">
          <div className="box-h"><h3>Latest reviews</h3><Link to="/admin/reviews">Moderate →</Link></div>
          {recent.length ? recent.map((r) => (
            <p className="rowp" key={r.id}><span>{r.name} on {products.find((p) => p.id === r.pid)?.name}</span><b>{r.stars} ★</b></p>
          )) : <small className="muted">No reviews yet.</small>}
        </div>
      </div>
      <p className="muted small">Top-rated product: {(() => { const b = [...products].map((p) => ({ p, r: ratingOf(reviews, p.id) })).filter((x) => x.r.n).sort((a, b) => b.r.avg - a.r.avg)[0]; return b ? `${b.p.name} (${b.r.avg.toFixed(1)} ★)` : "—"; })()}</p>
    </>
  );
}
