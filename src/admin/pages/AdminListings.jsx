import { useState } from "react";
import { useStore } from "@/store/StoreProvider";
import { fmtDateTime, inr } from "@/utils/format";
import ListingDetail, { LISTING_STATUS, PAY_STATUS } from "@/components/sell/ListingDetail";

const FILTERS = ["All", "Pending", "Live", "Rejected"];

function PayVerify({ l, kind = "listing" }) {
  const { verifyPayment } = useStore();
  const [rej, setRej] = useState(false);
  const [why, setWhy] = useState("");
  if (!l.payment?.txn) return null;
  const ps = PAY_STATUS[l.payment.status];
  return (
    <div className={"paybox pb-" + l.payment.status}>
      <p><b>Fee {inr(l.payment.amount)}</b> · Txn <span className="mono">{l.payment.txn}</span> <span className={"tag " + ps.cls}>{ps.label}</span></p>
      {l.payment.status === "Pending" && !rej && (
        <div className="acts">
          <button className="btn sm" onClick={() => verifyPayment(kind, l.id, true)}>✅ Payment received</button>
          <button className="btn sm ghost" onClick={() => setRej(true)}>❌ Not received</button>
        </div>
      )}
      {rej && (
        <div className="rej">
          <input placeholder="Reason (e.g. amount not received)" value={why} onChange={(e) => setWhy(e.target.value)} />
          <button className="btn sm" onClick={() => { verifyPayment(kind, l.id, false, why.trim()); setRej(false); setWhy(""); }}>Reject payment</button>
          <button className="lnk" onClick={() => setRej(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
}

function Card({ l, onView }) {
  const { reviewListing, removeListing } = useStore();
  const [mode, setMode] = useState(null); // "approve" | "reject"
  const [price, setPrice] = useState(l.price);
  const [note, setNote] = useState("");
  const st = LISTING_STATUS[l.status] || LISTING_STATUS.Pending;
  const feeBlock = l.payment && l.payment.status !== "Verified";

  return (
    <div className="box lst adm-l">
      <div className="lst-main">
        <img src={l.photos[0]} alt={l.title} onClick={onView} />
        <div>
          <div className="ord-top"><b>#{l.id}</b><span className={"tag " + st.cls}>{st.label}</span><small>{fmtDateTime(l.created)}</small></div>
          <b>{l.title}</b>
          <small>{l.author} · {l.edition} · {l.condition} · {l.cat} › {l.sub}</small>
          <span>Seller asks <b>{inr(l.price)}</b> <s>{inr(l.mrp)}</s>{l.approvedPrice ? <> · listed at <b>{inr(l.approvedPrice)}</b></> : null}</span>
          <small>👤 {l.pickup.name} · {l.pickup.phone}<br />📍 {l.pickup.address}, {l.pickup.city} – {l.pickup.pin}</small>
        </div>
      </div>
      <div className="strip">{l.photos.map((p, i) => <img key={i} src={p} alt="" onClick={onView} />)}</div>

      <PayVerify l={l} />

      {l.status === "Pending" && mode === null && (
        <div className="acts">
          <button className="btn sm" disabled={feeBlock} onClick={() => setMode("approve")} title={feeBlock ? "Verify the listing fee first" : ""}>✅ Approve & publish</button>
          <button className="btn sm ghost" onClick={() => setMode("reject")}>❌ Reject</button>
          {feeBlock && <small className="warnx">Verify the listing fee payment first.</small>}
        </div>
      )}
      {mode === "approve" && (
        <div className="rej">
          <label>Final selling price (₹)<input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} /></label>
          <label>Note to seller (optional)<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Price adjusted for condition" /></label>
          <div className="acts">
            <button className="btn sm" disabled={!+price} onClick={() => { reviewListing(l.id, "approve", { price: +price, note }); setMode(null); }}>Publish in store</button>
            <button className="lnk" onClick={() => setMode(null)}>Cancel</button>
          </div>
        </div>
      )}
      {mode === "reject" && (
        <div className="rej">
          <label>Reason (shown to seller)<textarea rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Photos are blurry – please re-submit" /></label>
          <div className="acts">
            <button className="btn sm" disabled={!note.trim()} onClick={() => { reviewListing(l.id, "reject", { note: note.trim() }); setMode(null); }}>Reject listing</button>
            <button className="lnk" onClick={() => setMode(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="acts">
        <button className="btn sm ghost" onClick={onView}>🔍 Full details</button>
        <a className="btn sm" href={"tel:+91" + l.pickup.phone}>📞 Call</a>
        <a className="btn sm wa" target="_blank" rel="noreferrer" href={`https://wa.me/91${l.pickup.phone}?text=${encodeURIComponent(`Hi ${l.pickup.name}, this is BooksTroupe about your book "${l.title}" (request ${l.id}).`)}`}>WhatsApp</a>
        <button className="lnk danger" onClick={() => window.confirm("Delete this request permanently?") && removeListing(l.id)}>Delete</button>
      </div>
    </div>
  );
}

export default function AdminListings() {
  const { listings } = useStore();
  const [f, setF] = useState("All");
  const [q, setQ] = useState("");
  const [view, setView] = useState(null);
  const list = listings.filter((l) => (f === "All" || l.status === f) && (!q || `${l.id}${l.title}${l.author}${l.pickup.name}${l.pickup.phone}`.toLowerCase().includes(q.toLowerCase())));
  const live = view && listings.find((l) => l.id === view);

  return (
    <>
      <div className="adm-head"><h2>Sell requests <small>({list.length})</small></h2></div>
      <div className="status-chips">
        {FILTERS.map((s) => <button key={s} className={f === s ? "on" : ""} onClick={() => setF(s)}>{s}<em>{s === "All" ? listings.length : listings.filter((l) => l.status === s).length}</em></button>)}
      </div>
      <div className="toolbar"><input placeholder="Search title, author, seller, phone…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!list.length && <p className="empty">No sell requests yet. When a customer submits one it appears here with a notification.</p>}
      <div className="ord-grid">{list.map((l) => <Card key={l.id} l={l} onView={() => setView(l.id)} />)}</div>
      {live && <ListingDetail l={live} admin onClose={() => setView(null)} />}
    </>
  );
}
