import { useState } from "react";
import { useStore } from "@/store/StoreProvider";
import { fmtDateTime, inr } from "@/utils/format";
import { downloadCsv } from "@/utils/csv";
import { PAY_STATUS } from "@/components/sell/ListingDetail";

const ST = ["New", "Confirmed", "Out for delivery", "Delivered", "Cancelled"];
const TPL = {
  confirm: (n) => `Hi ${n.name}, your BooksTroupe order ${n.id} is confirmed ✅. Total ${inr(n.total)}.`,
  issue: (n) => `Hi ${n.name}, there is a small issue with your order ${n.id}. Please reply so we can sort it out quickly.`,
  outside: (n) => `Hi ${n.name}, your address is outside our Rayagada same-day area. We will confirm delivery time/charges for order ${n.id}.`,
  closed: (n) => `Hi ${n.name}, our shop is closed right now. Your order ${n.id} will be processed when we open. Thank you 🙏`,
  out: (n) => `Hi ${n.name}, your order ${n.id} is out for delivery 🚚.`,
  paid: (n) => `Hi ${n.name}, we have received your payment for order ${n.id}. Thank you! 🙏`,
  remind: (n) => `Hi ${n.name}, a gentle reminder about your BooksTroupe order ${n.id}. Please reply to confirm.`,
};

export default function AdminOrders() {
  const { orders, setOrderStatus, verifyPayment } = useStore();
  const [rej, setRej] = useState(null); // order id whose payment is being rejected
  const [why, setWhy] = useState("");
  const [t, setT] = useState("confirm");
  const [fs, setFs] = useState("All");
  const [q, setQ] = useState("");

  const wa = (o) => `https://wa.me/91${o.phone}?text=${encodeURIComponent(TPL[t](o))}`;
  const list = orders.filter((o) => (fs === "All" || (fs === "Payment to verify" ? o.payment?.status === "Pending" : o.status === fs)) && (!q || `${o.id}${o.name}${o.phone}`.toLowerCase().includes(q.toLowerCase())));
  const setStatus = setOrderStatus;

  const exportCsv = () =>
    downloadCsv("orders.csv", [
      ["Order", "Date", "Name", "Phone", "Address", "Pin", "Items", "Total", "Payment", "Txn ID", "Payment status", "Status"],
      ...orders.map((o) => [o.id, o.created, o.name, o.phone, o.address, o.pin, o.items.map((i) => `${i.name} x${i.qty}`).join("; "), o.total, o.pay, o.payment?.txn || "", o.payment?.status || "", o.status]),
    ]);

  return (
    <>
      <div className="adm-head"><h2>All orders <small>({list.length})</small></h2><button className="btn sm ghost" onClick={exportCsv}>⬇ Export CSV</button></div>

      <div className="status-chips">
        {["All", "Payment to verify", ...ST].map((s) => (
          <button key={s} className={fs === s ? "on" : ""} onClick={() => setFs(s)}>
            {s}<em>{s === "All" ? orders.length : s === "Payment to verify" ? orders.filter((o) => o.payment?.status === "Pending").length : orders.filter((o) => o.status === s).length}</em>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input placeholder="Search order, name, phone…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={t} onChange={(e) => setT(e.target.value)} aria-label="WhatsApp template">
          <option value="confirm">WhatsApp: Order confirmed</option>
          <option value="issue">WhatsApp: Issue with order</option>
          <option value="outside">WhatsApp: Outside area</option>
          <option value="closed">WhatsApp: Shop closed</option>
          <option value="out">WhatsApp: Out for delivery</option>
          <option value="paid">WhatsApp: Payment received</option>
          <option value="remind">WhatsApp: Reminder</option>
        </select>
      </div>

      {!list.length && <p className="empty">No orders found.</p>}
      <div className="ord-grid">
        {list.map((o) => (
          <div className="box ord" key={o.id}>
            <div className="ord-top">
              <b>#{o.id}</b>
              <span className={"tag st-" + o.status.replace(/\s/g, "")}>{o.status}</span>
              {o.outside && <span className="tag warnt">Outside area</span>}
              <small>{fmtDateTime(o.created)}</small>
            </div>
            <p><b>{o.name}</b> · {o.phone}<br />{o.address} – {o.pin}</p>
            <p className="items">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
            <b>{inr(o.total)} · {o.pay}</b>
            {o.payment && (
              <div className={"paybox pb-" + o.payment.status}>
                <p>
                  <span className={"tag " + PAY_STATUS[o.payment.status]?.cls}>{PAY_STATUS[o.payment.status]?.label}</span>{" "}
                  {o.payment.txn ? <>Txn ID <span className="mono">{o.payment.txn}</span> · {fmtDateTime(o.payment.at)}</> : "Customer has not submitted a transaction ID yet."}
                  {o.payment.reason && <><br /><small className="bad">{o.payment.reason}</small></>}
                </p>
                {o.payment.status === "Pending" && rej !== o.id && (
                  <div className="acts">
                    <button className="btn sm" onClick={() => verifyPayment("order", o.id, true)}>✅ Payment received – confirm order</button>
                    <button className="btn sm ghost" onClick={() => { setRej(o.id); setWhy(""); }}>❌ Not received</button>
                  </div>
                )}
                {rej === o.id && (
                  <div className="rej">
                    <input placeholder="Reason (e.g. amount not received)" value={why} onChange={(e) => setWhy(e.target.value)} />
                    <button className="btn sm" onClick={() => { verifyPayment("order", o.id, false, why.trim()); setRej(null); }}>Reject payment</button>
                    <button className="lnk" onClick={() => setRej(null)}>Cancel</button>
                  </div>
                )}
              </div>
            )}
            <div className="acts">
              <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} aria-label="Order status">{ST.map((s) => <option key={s}>{s}</option>)}</select>
              <a className="btn sm" href={"tel:+91" + o.phone}>📞 Call</a>
              <a className="btn sm wa" target="_blank" rel="noreferrer" href={wa(o)}>WhatsApp</a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
