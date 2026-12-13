import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { SELL_PHOTOS } from "@/config/sell";
import { fmtDateTime, inr } from "@/utils/format";

export const LISTING_STATUS = {
  Pending: { label: "Under review", cls: "st-Pending" },
  Live: { label: "Live in store", cls: "st-Live" },
  Rejected: { label: "Not approved", cls: "st-Cancelled" },
};
export const PAY_STATUS = {
  Awaiting: { label: "Payment awaited", cls: "pay-Awaiting" },
  Pending: { label: "Verifying payment", cls: "pay-Pending" },
  Verified: { label: "Payment verified", cls: "pay-Verified" },
  Rejected: { label: "Payment rejected", cls: "pay-Rejected" },
};

export function Timeline({ items }) {
  return (
    <ol className="tl">
      {[...items].reverse().map((h, i) => (
        <li key={i} className={i === 0 ? "now" : ""}><i /><div><b>{h.s}</b><small>{fmtDateTime(h.at)}</small>{h.note && <p>{h.note}</p>}</div></li>
      ))}
    </ol>
  );
}

// Full details of one sell request: photos, book info, pickup, payout, payment and history.
export default function ListingDetail({ l, onClose, admin, footer }) {
  const [big, setBig] = useState(0);
  const st = LISTING_STATUS[l.status] || LISTING_STATUS.Pending;
  return (
    <Modal title={l.title} sub={`Request #${l.id} · ${fmtDateTime(l.created)}`} onClose={onClose} size="lg" z={1} footer={footer}>
      <div className="ld">
        <div className="ld-photos">
          <img className="ld-main" src={l.photos[big]} alt={SELL_PHOTOS[big]?.label} />
          <div className="ld-thumbs">
            {l.photos.map((p, i) => (
              <button key={i} className={i === big ? "on" : ""} onClick={() => setBig(i)} aria-label={SELL_PHOTOS[i]?.label}><img src={p} alt="" /><small>{SELL_PHOTOS[i]?.label}</small></button>
            ))}
          </div>
        </div>
        <div className="ld-info">
          <div className="ord-top"><span className={"tag " + st.cls}>{st.label}</span>{l.payment && <span className={"tag " + PAY_STATUS[l.payment.status]?.cls}>{PAY_STATUS[l.payment.status]?.label}</span>}</div>
          <p className="muted">{l.author} · {l.lang} · {l.cat} › {l.sub}</p>
          <dl className="rv-grid">
            <div><dt>Edition</dt><dd>{l.edition}{l.year ? ` (${l.year})` : ""}</dd></div>
            <div><dt>Condition</dt><dd>{l.condition}</dd></div>
            <div><dt>MRP</dt><dd>{inr(l.mrp)}</dd></div>
            <div><dt>{l.approvedPrice ? "Listed at" : "Your price"}</dt><dd><b>{inr(l.approvedPrice || l.price)}</b>{l.approvedPrice && l.approvedPrice !== l.price ? <small> (you asked {inr(l.price)})</small> : null}</dd></div>
            {l.publisher && <div><dt>Publisher</dt><dd>{l.publisher}</dd></div>}
            {l.isbn && <div><dt>ISBN</dt><dd>{l.isbn}</dd></div>}
            {l.desc && <div className="w"><dt>Description</dt><dd>{l.desc}</dd></div>}
            <div className="w"><dt>Pickup</dt><dd>{l.pickup.name} · {l.pickup.phone}<br />{l.pickup.address}{l.pickup.landmark ? `, ${l.pickup.landmark}` : ""}, {l.pickup.city} – {l.pickup.pin}<br /><small>{l.pickup.slot}</small></dd></div>
            <div className="w"><dt>Payout UPI</dt><dd>{l.payoutUpi}</dd></div>
            {l.payment && <div className="w"><dt>Listing fee</dt><dd>{inr(l.payment.amount)}{l.payment.txn ? <> · Txn <span className="mono">{l.payment.txn}</span></> : " · not paid yet"}{l.payment.reason ? <><br /><small className="bad">{l.payment.reason}</small></> : null}</dd></div>}
          </dl>
          <h4 className="ld-h">History</h4>
          <Timeline items={l.history || []} />
          {admin && null}
        </div>
      </div>
    </Modal>
  );
}
