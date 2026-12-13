import { useMemo, useState } from "react";
import { useStore } from "@/store/StoreProvider";
import { fmtDate, initials } from "@/utils/format";
import Stars from "@/components/ui/Stars";

export default function AdminReviews() {
  const { reviews, toggleReview, removeReview, products } = useStore();
  const [f, setF] = useState("all");
  const [q, setQ] = useState("");

  const list = useMemo(
    () =>
      reviews.filter((r) => {
        const pn = products.find((p) => p.id === r.pid)?.name || "";
        return (
          (f === "all" || (f === "hidden" ? r.show === false : f === "visible" ? r.show !== false : r.stars === +f)) &&
          (!q || `${r.name}${r.title}${r.text}${pn}`.toLowerCase().includes(q.toLowerCase()))
        );
      }),
    [reviews, f, q, products],
  );
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length : 0;
  const toggle = toggleReview;

  return (
    <>
      <div className="adm-head"><h2>Reviews <small>({list.length})</small></h2><div className="rate-chip"><Stars value={avg} size={16} /> <b>{avg ? avg.toFixed(1) : "–"}</b></div></div>

      <div className="status-chips">
        {[["all", "All"], ["visible", "Visible"], ["hidden", "Hidden"], ["5", "5 ★"], ["4", "4 ★"], ["3", "3 ★"], ["2", "2 ★"], ["1", "1 ★"]].map(([k, l]) => (
          <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)}>{l}</button>
        ))}
      </div>
      <div className="toolbar"><input placeholder="Search reviewer, book or text…" value={q} onChange={(e) => setQ(e.target.value)} /></div>

      {!list.length && <p className="empty">No reviews found.</p>}
      <div className="ord-grid">
        {list.map((r) => {
          const p = products.find((x) => x.id === r.pid);
          return (
            <div className="box rvc" key={r.id}>
              <div className="rvc-prod">{p && <img src={p.images[0]} alt="" />}<span>{p?.name || "Deleted product"}</span><span className={"tag " + (r.show === false ? "st-Cancelled" : "st-Delivered")}>{r.show === false ? "Hidden" : "Visible"}</span></div>
              <div className="rvc-head"><span className="avatar sm">{initials(r.name)}</span><div><b>{r.name}</b><small>{fmtDate(r.date)}{r.verified ? " · ✔ Verified buyer" : ""}</small></div><Stars value={r.stars} size={15} /></div>
              {r.title && <b>{r.title}</b>}
              <p>{r.text}</p>
              <div className="acts">
                <button className="btn sm ghost" onClick={() => toggle(r.id)}>{r.show === false ? "Show" : "Hide"}</button>
                <button className="lnk" onClick={() => window.confirm("Delete this review?") && removeReview(r.id)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
