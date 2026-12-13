import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { inr } from "@/utils/format";
import { DELIVERY_FEE, FREE_DELIVERY, WA } from "@/config/env";
import EmptyState from "@/components/ui/EmptyState";
import PaymentModal from "@/components/payment/PaymentModal";
import { payNote } from "@/pages/Account";

export default function Checkout() {
  const { lines, subtotal, user, placeOrder, orders, submitPayment } = useStore();
  const [f, setF] = useState({ name: user?.name || "", phone: user?.phone || "", address: "", pin: "765001", pay: "COD" });
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const ship = subtotal < FREE_DELIVERY ? DELIVERY_FEE : 0;
  const total = subtotal + ship;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (!user)
    return (
      <main className="wrap">
        <EmptyState icon="🔒" title="Login to place your order" text="It takes under a minute to create an account." action={{ to: "/login", label: "Login / Register" }} />
      </main>
    );

  if (done) {
    const cur = orders.find((o) => o.id === done.id) || done; // live copy – updates when admin verifies
    const pay = cur.payment;
    const msg = `New order ${done.id}\n${done.items.map((i) => `${i.name} x${i.qty}`).join("\n")}\nTotal: ₹${done.total}\n${done.name} ${done.phone}\n${done.address} - ${done.pin}${done.outside ? "\n(OUTSIDE delivery area)" : ""}${pay?.txn ? `\nPaid by QR · Txn ${pay.txn}` : ""}`;
    return (
      <main className="wrap">
        <div className="done box">
          <div className="done-ic">{pay?.status === "Verified" ? "✅" : pay ? "🙏" : "✅"}</div>
          <h1>{pay?.status === "Pending" ? "Thank you!" : pay?.status === "Verified" ? "Payment approved!" : "Order placed!"}</h1>
          <p>Order ID <b>{done.id}</b>.{!pay && " We'll confirm on WhatsApp shortly."}</p>
          {pay && <p className={"paybox pb-" + pay.status}>{payNote(pay)}{pay.txn && <><br /><small>Txn ID: <span className="mono">{pay.txn}</span></small></>}</p>}
          {pay && (pay.status === "Awaiting" || pay.status === "Rejected") && <button className="btn" onClick={() => setPaying(true)}>{pay.status === "Awaiting" ? `Pay ${inr(done.total)} by QR` : "Re-submit transaction ID"}</button>}
          {done.outside && <p className="warn">Your PIN code is outside Rayagada. We will contact you to confirm delivery.</p>}
          <div className="acts center">
            <a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`}>Send details on WhatsApp</a>
            <Link className="btn ghost" to="/account">My orders</Link>
          </div>
        </div>
        {paying && pay && (
          <PaymentModal
            amount={done.total}
            title={`Order #${done.id}`}
            prevTxn={pay.txn}
            rejected={pay.status === "Rejected" ? pay.reason || true : false}
            onSubmit={(t) => submitPayment("order", done.id, t)}
            onClose={() => setPaying(false)}
          />
        )}
      </main>
    );
  }

  if (!lines.length)
    return (
      <main className="wrap">
        <EmptyState icon="🛒" title="Your cart is empty" action={{ to: "/shop", label: "Start shopping" }} />
      </main>
    );

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const o = await placeOrder({ ...f, total });
    if (!o) { setBusy(false); return; }
    setDone(o);
    setBusy(false);
    if (o.payment) setPaying(true); // open the QR straight away
  };

  return (
    <main className="wrap">
      <div className="page-title"><h1>Checkout</h1></div>
      <div className="two-col">
        <form className="box form" onSubmit={submit}>
          <h3>Delivery details</h3>
          <label>Full name<input required value={f.name} onChange={set("name")} autoComplete="name" /></label>
          <label>WhatsApp number<input required inputMode="numeric" pattern="[0-9]{10}" title="10 digits" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
          <label>Full address<textarea required rows="3" value={f.address} onChange={set("address")} autoComplete="street-address" /></label>
          <label>PIN code<input required inputMode="numeric" pattern="[0-9]{6}" title="6 digits" value={f.pin} onChange={set("pin")} autoComplete="postal-code" /></label>
          <label>Payment<select value={f.pay} onChange={set("pay")}><option value="COD">Cash on delivery</option><option value="QR / UPI">Pay now by QR (UPI)</option><option value="UPI on delivery">UPI on delivery</option></select></label>
          {f.pay === "QR / UPI" && <p className="qr-hint">📲 The QR opens right after you place the order. Pay on any UPI app, then submit the transaction ID.</p>}
          <button className="btn big" disabled={busy}>{busy ? "Placing…" : f.pay === "QR / UPI" ? `Place order & pay · ${inr(total)}` : `Place order · ${inr(total)}`}</button>
        </form>
        <aside className="box sum">
          <h3>Items</h3>
          {lines.map((l) => <p key={l.id}><span>{l.name} × {l.qty}</span><b>{inr(l.price * l.qty)}</b></p>)}
          <p><span>Delivery</span><b>{ship ? inr(ship) : "Free"}</b></p>
          <p className="tot"><span>Total</span><b>{inr(total)}</b></p>
        </aside>
      </div>
    </main>
  );
}
