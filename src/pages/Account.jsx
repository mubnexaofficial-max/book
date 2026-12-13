import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { fmtDateTime, initials, inr } from "@/utils/format";
import EmptyState from "@/components/ui/EmptyState";
import Stars from "@/components/ui/Stars";
import PaymentModal from "@/components/payment/PaymentModal";
import NotificationList from "@/components/notifications/NotificationList";
import ListingDetail, { LISTING_STATUS, PAY_STATUS } from "@/components/sell/ListingDetail";
import { SELL_FEE } from "@/config/env";

const STEPS = ["New", "Confirmed", "Out for delivery", "Delivered"];
const TABS = [["orders", "My orders"], ["listings", "My listings"], ["notifications", "Notifications"], ["reviews", "My reviews"], ["profile", "Profile"]];

// short human message for each payment state
export const payNote = (p) =>
  ({
    Awaiting: "Complete your QR payment and submit the transaction ID.",
    Pending: "Thank you! We got your transaction ID – waiting for admin approval.",
    Verified: "Payment approved ✅",
    Rejected: "Payment could not be verified. Please re-submit the correct transaction ID.",
  })[p?.status] || "";

export default function Account() {
  const { user, setUser, updateUser, orders, reviews, products, listings, myNotifs, openSell, submitPayment } = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const tab = TABS.some(([k]) => k === sp.get("tab")) ? sp.get("tab") : "orders";
  const setTab = (k) => setSp({ tab: k }, { replace: true });
  const [f, setF] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
  const [payFor, setPayFor] = useState(null); // { kind, rec }
  const [view, setView] = useState(null); // listing detail

  if (!user)
    return (
      <main className="wrap">
        <EmptyState icon="🔒" title="Please login" text="Login to see your orders and profile." action={{ to: "/login", label: "Login" }} />
        <p className="center-t"><Link to="/register">Create an account</Link></p>
      </main>
    );

  const mine = orders.filter((o) => o.uid === user.id);
  const myListings = listings.filter((l) => l.uid === user.id);
  const spent = mine.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0);
  const myReviews = reviews.filter((r) => r.uid === user.id);
  const unread = myNotifs.filter((n) => !n.read).length;
  // keep payment modal / detail fresh when the store changes
  const livePay = payFor && (payFor.kind === "order" ? orders : listings).find((x) => x.id === payFor.rec.id);
  const liveView = view && listings.find((l) => l.id === view.id);

  return (
    <main className="wrap acc">
      <div className="acc-head">
        <div className="avatar">{initials(user.name)}</div>
        <div><h1>Hi, {user.name.split(" ")[0]}</h1><small>{user.email} · {user.phone}</small></div>
        <button className="btn ghost sm" onClick={() => { setUser(null); nav("/"); }}>Logout</button>
      </div>

      <div className="acc-stats">
        <div><small>Orders</small><b>{mine.length}</b></div>
        <div><small>Total spent</small><b>{inr(spent)}</b></div>
        <div><small>Books listed</small><b>{myListings.length}</b></div>
      </div>

      <button className="sell-banner" onClick={openSell}>
        <span>📖</span><div><b>Sell your old books</b><small>Upload 6 photos, set your price – we pick it up from you.</small></div><i>Sell →</i>
      </button>

      <div className="tabsx">
        {TABS.map(([k, l]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            {l}{k === "notifications" && unread > 0 && <em className="tabn">{unread}</em>}{k === "listings" && myListings.length > 0 && <em className="tabn soft">{myListings.length}</em>}
          </button>
        ))}
      </div>

      {tab === "orders" && (mine.length ? mine.map((o) => {
        const si = STEPS.indexOf(o.status);
        const ps = o.payment && PAY_STATUS[o.payment.status];
        return (
          <div className="box ord" key={o.id}>
            <div className="ord-top"><b>#{o.id}</b><span className={"tag st-" + o.status.replace(/\s/g, "")}>{o.status}</span>{ps && <span className={"tag " + ps.cls}>{ps.label}</span>}<small>{fmtDateTime(o.created)}</small></div>
            {o.status !== "Cancelled" && (
              <div className="track">{STEPS.map((s, i) => <div key={s} className={i <= si ? "done" : ""}><i /><span>{s}</span></div>)}</div>
            )}
            <p>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
            <b>{inr(o.total)} · {o.pay}</b>
            {o.payment && (
              <div className={"paybox pb-" + o.payment.status}>
                <p>{payNote(o.payment)}{o.payment.reason && o.payment.status === "Rejected" ? ` (${o.payment.reason})` : ""}{o.payment.txn && <><br /><small>Txn ID: <span className="mono">{o.payment.txn}</span></small></>}</p>
                {(o.payment.status === "Awaiting" || o.payment.status === "Rejected") && o.status !== "Cancelled" && (
                  <button className="btn sm" onClick={() => setPayFor({ kind: "order", rec: o })}>{o.payment.status === "Awaiting" ? "Pay by QR" : "Re-submit ID"}</button>
                )}
              </div>
            )}
          </div>
        );
      }) : <EmptyState icon="📦" title="No orders yet" text="Your orders will show up here." action={{ to: "/shop", label: "Start shopping" }} />)}

      {tab === "listings" && (myListings.length ? (
        <div className="lst-grid">
          {myListings.map((l) => {
            const st = LISTING_STATUS[l.status] || LISTING_STATUS.Pending;
            const ps = l.payment && PAY_STATUS[l.payment.status];
            return (
              <div className="box lst" key={l.id}>
                <button className="lst-main" onClick={() => setView(l)}>
                  <img src={l.photos[0]} alt={l.title} />
                  <div>
                    <div className="ord-top"><span className={"tag " + st.cls}>{st.label}</span>{ps && <span className={"tag " + ps.cls}>{ps.label}</span>}</div>
                    <b>{l.title}</b>
                    <small>{l.author} · {l.edition} · {l.condition}</small>
                    <strong>{inr(l.approvedPrice || l.price)}</strong>
                    <small>#{l.id} · {fmtDateTime(l.created)}</small>
                  </div>
                </button>
                {l.status === "Rejected" && <p className="warn">{l.history[l.history.length - 1]?.note}</p>}
                {l.payment && (l.payment.status === "Awaiting" || l.payment.status === "Rejected") && (
                  <div className={"paybox pb-" + l.payment.status}><p>{payNote(l.payment)}</p><button className="btn sm" onClick={() => setPayFor({ kind: "listing", rec: l })}>{l.payment.status === "Awaiting" ? `Pay ${inr(SELL_FEE)} by QR` : "Re-submit ID"}</button></div>
                )}
                <div className="acts">
                  <button className="btn sm ghost" onClick={() => setView(l)}>View details & history</button>
                  {l.productId && <Link className="btn sm" to={`/product/${l.productId}`}>View in store</Link>}
                </div>
              </div>
            );
          })}
        </div>
      ) : <EmptyState icon="📖" title="No books listed yet" text="Sell your old books to other readers – it takes 2 minutes." action={{ label: "Sell a book", onClick: openSell }} />)}

      {tab === "notifications" && <NotificationList scope="user" />}

      {tab === "reviews" && (myReviews.length ? myReviews.map((r) => {
        const p = products.find((x) => x.id === r.pid);
        return (
          <Link key={r.id} to={`/product/${r.pid}#reviews`} className="box myrev">
            {p && <img src={p.images[0]} alt="" />}
            <div><b>{p?.name}</b><Stars value={r.stars} size={15} /><p>{r.title || r.text}</p></div>
          </Link>
        );
      }) : <EmptyState icon="⭐" title="No reviews yet" text="Rate the books you've read from their product page." action={{ to: "/shop", label: "Browse books" }} />)}

      {tab === "profile" && (
        <form className="box af prof" onSubmit={(e) => { e.preventDefault(); updateUser(f); }}>
          <label>Full name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>Email<input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label>WhatsApp number<input required pattern="[0-9]{10}" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
          <button className="btn">Save changes</button>
        </form>
      )}

      {livePay && (
        <PaymentModal
          amount={payFor.kind === "order" ? livePay.total : SELL_FEE}
          title={payFor.kind === "order" ? `Order #${livePay.id}` : `Listing fee · ${livePay.id}`}
          prevTxn={livePay.payment?.txn}
          rejected={livePay.payment?.status === "Rejected" ? livePay.payment.reason || true : false}
          onSubmit={(t) => submitPayment(payFor.kind, livePay.id, t)}
          onClose={() => setPayFor(null)}
        />
      )}
      {liveView && <ListingDetail l={liveView} onClose={() => setView(null)} />}
    </main>
  );
}
