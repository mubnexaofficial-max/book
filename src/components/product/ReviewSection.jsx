import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { ratingOf, fmtDate, initials } from "@/utils/format";
import Stars from "@/components/ui/Stars";
import StarRatingInput from "@/components/ui/StarRatingInput";

const PAGE = 5;
const EMPTY = { stars: 0, title: "", text: "" };

export default function ReviewSection({ product }) {
  const { reviews, user, submitReview, deleteOwnReview, hasPurchased } = useStore();
  const loc = useLocation();
  const { n, avg, dist, list } = ratingOf(reviews, product.id);
  const mine = user ? reviews.find((r) => r.pid === product.id && r.uid === user.id) : null;

  const [filter, setFilter] = useState(0); // 0 = all
  const [sort, setSort] = useState("new");
  const [shown, setShown] = useState(PAGE);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => { setFilter(0); setShown(PAGE); setForm(EMPTY); setEditing(false); }, [product.id]);

  const visible = useMemo(() => {
    let l = filter ? list.filter((r) => r.stars === filter) : [...list];
    if (sort === "new") l.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
    if (sort === "high") l.sort((a, b) => b.stars - a.stars);
    if (sort === "low") l.sort((a, b) => a.stars - b.stars);
    return l;
  }, [list, filter, sort]);

  const startEdit = () => { setForm({ stars: mine.stars, title: mine.title || "", text: mine.text || "" }); setEditing(true); };

  const submit = (e) => {
    e.preventDefault();
    if (!form.stars) return setErr("Please tap a star to choose your rating.");
    if (form.text.trim().length < 10) return setErr("Please write at least 10 characters about the book.");
    setErr("");
    submitReview({
      pid: product.id, uid: user.id, name: user.name,
      stars: form.stars, title: form.title.trim(), text: form.text.trim(),
      verified: hasPurchased(product.id),
    });
    setForm(EMPTY); setEditing(false);
  };

  const canWrite = !!user && (!mine || editing);

  return (
    <section className="reviews" id="reviews" aria-labelledby="rev-h">
      <h2 id="rev-h">Ratings & Reviews</h2>

      <div className="rev-top">
        {/* ---------- summary ---------- */}
        <div className="rev-sum">
          <div className="rev-score">
            <b>{n ? avg.toFixed(1) : "–"}</b>
            <div>
              <Stars value={avg} size={20} />
              <small>{n ? `${n} review${n > 1 ? "s" : ""}` : "No reviews yet"}</small>
            </div>
          </div>
          <div className="rev-bars">
            {[5, 4, 3, 2, 1].map((s, k) => {
              const pct = n ? (dist[k] / n) * 100 : 0;
              return (
                <button
                  key={s}
                  className={"bar-row" + (filter === s ? " on" : "")}
                  onClick={() => { setFilter(filter === s ? 0 : s); setShown(PAGE); }}
                  disabled={!dist[k]}
                  aria-label={`${dist[k]} reviews with ${s} stars`}
                >
                  <span>{s} ★</span>
                  <i><u style={{ width: pct + "%" }} /></i>
                  <em>{dist[k]}</em>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------- write box ---------- */}
        <div className="rev-write">
          {!user && (
            <div className="rev-cta">
              <div className="big" aria-hidden>⭐</div>
              <h3>Read it? Rate it.</h3>
              <p>Login to share your rating and help other readers.</p>
              <Link className="btn" to="/login" state={{ from: loc.pathname + "#reviews" }}>Login to review</Link>
            </div>
          )}

          {user && mine && !editing && (
            <div className="rev-mine">
              <h3>Your review</h3>
              <Stars value={mine.stars} size={20} />
              {mine.title && <b>{mine.title}</b>}
              <p>{mine.text}</p>
              <div className="acts">
                <button className="btn sm ghost" onClick={startEdit}>Edit</button>
                <button className="lnk" onClick={() => window.confirm("Delete your review?") && deleteOwnReview(mine.id)}>Delete</button>
              </div>
            </div>
          )}

          {canWrite && (
            <form onSubmit={submit} className="rev-form" noValidate>
              <h3>{editing ? "Edit your review" : "Write a review"}</h3>
              <StarRatingInput value={form.stars} onChange={(v) => { setForm({ ...form, stars: v }); setErr(""); }} />
              <input
                placeholder="Headline (optional) – e.g. Loved the story!"
                maxLength={80}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <textarea
                rows={4}
                maxLength={800}
                placeholder="What did you like or dislike? Would you recommend it?"
                value={form.text}
                onChange={(e) => { setForm({ ...form, text: e.target.value }); setErr(""); }}
              />
              <div className="rev-count">{form.text.length}/800</div>
              {err && <p className="err" role="alert">{err}</p>}
              <div className="acts">
                <button className="btn">{editing ? "Update review" : "Submit review"}</button>
                {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(false); setForm(EMPTY); setErr(""); }}>Cancel</button>}
              </div>
            </form>
          )}
        </div>
      </div>

      {/* ---------- list ---------- */}
      {n > 0 && (
        <>
          <div className="rev-bar">
            <b>{filter ? `${filter}-star reviews` : "All reviews"} <small>({visible.length})</small></b>
            <div className="rev-ctl">
              {filter > 0 && <button className="chip on" onClick={() => setFilter(0)}>{filter} ★ ✕</button>}
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort reviews">
                <option value="new">Newest first</option>
                <option value="high">Highest rated</option>
                <option value="low">Lowest rated</option>
              </select>
            </div>
          </div>
          <ul className="rev-list">
            {visible.slice(0, shown).map((r) => (
              <li key={r.id} className="rev-item">
                <div className="avatar sm" aria-hidden>{initials(r.name)}</div>
                <div className="rev-body">
                  <div className="rev-meta">
                    <b>{r.name}</b>
                    {r.verified && <span className="verified">✔ Verified buyer</span>}
                    <small>{fmtDate(r.date)}{r.edited ? " · edited" : ""}</small>
                  </div>
                  <div className="rev-line"><span className="rate-pill">{r.stars} ★</span>{r.title && <b>{r.title}</b>}</div>
                  <p>{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
          {visible.length > shown && (
            <button className="btn ghost center" onClick={() => setShown(shown + PAGE)}>
              Show more reviews ({visible.length - shown})
            </button>
          )}
          {!visible.length && <p className="empty">No reviews with this rating.</p>}
        </>
      )}
    </section>
  );
}
