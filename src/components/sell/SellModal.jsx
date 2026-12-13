import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import Modal from "@/components/ui/Modal";
import PaymentModal from "@/components/payment/PaymentModal";
import { CATEGORIES } from "@/config/taxonomy";
import { SELL_FEE } from "@/config/env";
import { CONDITIONS, GUIDE, SELL_CATS, SELL_PHOTOS } from "@/config/sell";
import { shrinkImage } from "@/utils/image";
import { inr } from "@/utils/format";

const STEPS = ["Guidelines", "Book details", "Photos", "Pickup & price", "Review"];
const blank = (u) => ({
  title: "", author: "", cat: "Books", sub: "Odia Literature", lang: "Odia", edition: "", publisher: "", isbn: "", year: "",
  condition: "Good", mrp: "", price: "", desc: "",
  name: u?.name || "", phone: u?.phone || "", address: "", landmark: "", city: "Rayagada", pin: "765001", slot: "Any time", upi: "",
});

const Field = ({ label, hint, children, wide }) => (
  <label className={"fld" + (wide ? " wide" : "")}>{label}{children}{hint && <small>{hint}</small>}</label>
);

export default function SellModal() {
  const { sellOpen, closeSell, user, submitListing, submitPayment, listings } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [tab, setTab] = useState("instructions");
  const [seen, setSeen] = useState({ instructions: true });
  const [agree, setAgree] = useState(false);
  const [d, setD] = useState(() => blank(user));
  const [photos, setPhotos] = useState({});
  const [err, setErr] = useState("");
  const [busyPhoto, setBusyPhoto] = useState("");
  const [created, setCreated] = useState(null);
  const [pay, setPay] = useState(false);

  // keep the form pre-filled with the logged-in seller
  useEffect(() => {
    if (user) setD((x) => ({ ...x, name: x.name || user.name || "", phone: x.phone || user.phone || "" }));
  }, [user?.id]); // eslint-disable-line

  const live = created && listings.find((l) => l.id === created.id);
  const set = (k) => (e) => { setD((x) => ({ ...x, [k]: e.target.value })); setErr(""); };
  const subs = CATEGORIES.find((c) => c.name === d.cat)?.subs || [];

  const reset = () => { setStep(0); setTab("instructions"); setSeen({ instructions: true }); setAgree(false); setD(blank(user)); setPhotos({}); setErr(""); setCreated(null); setPay(false); };
  const close = () => { const done = step === 5; closeSell(); if (done) reset(); };

  if (!sellOpen) return null;

  if (!user)
    return (
      <Modal title="Sell your book" onClose={close} size="sm"
        footer={<><button className="btn ghost" onClick={close}>Not now</button><button className="btn" onClick={() => { close(); nav("/login"); }}>Login to continue</button></>}>
        <div className="pay-done">
          <div className="big-ic">📖</div>
          <h3>Login to sell a book</h3>
          <p>Create a free account or login so we can show your listing status and notify you when it's approved.</p>
          <p><button className="lnk" onClick={() => { close(); nav("/register"); }}>New here? Create an account →</button></p>
        </div>
      </Modal>
    );

  const allSeen = ["instructions", "privacy", "terms"].every((k) => seen[k]);
  const photoCount = SELL_PHOTOS.filter((s) => photos[s.k]).length;

  const pick = async (k, file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setErr("Please choose an image file (JPG / PNG).");
    if (file.size > 20 * 1024 * 1024) return setErr("That photo is too large (max 20 MB).");
    setBusyPhoto(k);
    try { const src = await shrinkImage(file, 640, 0.72); setPhotos((p) => ({ ...p, [k]: src })); setErr(""); }
    catch { setErr("Could not read that photo. Try another one."); }
    setBusyPhoto("");
  };

  const validate = (s) => {
    if (s === 0 && !(agree && allSeen)) return "Please read all three tabs and tick the agreement box.";
    if (s === 1) {
      if (d.title.trim().length < 3) return "Enter the book title.";
      if (!d.author.trim()) return "Enter the author / publisher name.";
      if (!d.edition.trim()) return "Enter the edition (e.g. 2nd edition, 2022).";
      if (!(+d.mrp > 0)) return "Enter the printed MRP of the book.";
      if (!(+d.price > 0)) return "Enter your expected selling price.";
      if (+d.price > +d.mrp) return "Expected price can't be higher than the MRP.";
    }
    if (s === 2 && photoCount < 6) return `Please add all 6 photos (${photoCount}/6 added).`;
    if (s === 3) {
      if (!d.name.trim()) return "Enter your name.";
      if (!/^[0-9]{10}$/.test(d.phone)) return "Enter a valid 10-digit phone number.";
      if (d.address.trim().length < 10) return "Enter your full pickup address.";
      if (!d.city.trim()) return "Enter your city / town.";
      if (!/^[0-9]{6}$/.test(d.pin)) return "Enter a valid 6-digit PIN code.";
      if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(d.upi.trim())) return "Enter your UPI ID for payout (e.g. name@okaxis).";
    }
    return "";
  };

  const next = () => {
    const m = validate(step);
    if (m) return setErr(m);
    setErr(""); setStep(step + 1);
  };
  const back = () => { setErr(""); setStep(Math.max(0, step - 1)); };

  const submit = async () => {
    for (const s of [1, 2, 3]) { const m = validate(s); if (m) { setStep(s); return setErr(m); } }
    const l = await submitListing({
      title: d.title.trim(), author: d.author.trim(), cat: d.cat, sub: d.sub, lang: d.lang.trim(), edition: d.edition.trim(),
      publisher: d.publisher.trim(), isbn: d.isbn.trim(), year: d.year.trim(), condition: d.condition, mrp: +d.mrp, price: +d.price, desc: d.desc.trim(),
      photos: SELL_PHOTOS.map((s) => photos[s.k]),
      pickup: { name: d.name.trim(), phone: d.phone, address: d.address.trim(), landmark: d.landmark.trim(), city: d.city.trim(), pin: d.pin, slot: d.slot },
      payoutUpi: d.upi.trim(),
    });
    if (!l) return;
    setCreated(l);
    setStep(5);
    if (SELL_FEE > 0) setPay(true);
  };

  /* ---------- footers ---------- */
  const footer =
    step === 5 ? (
      <>
        <button className="btn ghost" onClick={() => { reset(); }}>Sell another book</button>
        <button className="btn" onClick={() => { close(); nav("/account?tab=listings"); }}>View my listings</button>
      </>
    ) : (
      <>
        {step > 0 ? <button className="btn ghost" onClick={back}>← Back</button> : <button className="btn ghost" onClick={close}>Cancel</button>}
        {step < 4 ? (
          <button className="btn" onClick={next} disabled={step === 0 && !(agree && allSeen)}>{step === 0 ? "I agree – continue →" : "Next →"}</button>
        ) : (
          <button className="btn" onClick={submit}>✅ Submit for approval</button>
        )}
      </>
    );

  return (
    <>
      <Modal title={step === 5 ? "Request submitted" : "Sell your book"} sub={step === 5 ? undefined : `Step ${step + 1} of 5 · ${STEPS[step]}`} onClose={close} size="lg" footer={footer}>
        {step < 5 && (
          <ol className="stepper" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s} className={i < step ? "done" : i === step ? "on" : ""}><i>{i < step ? "✓" : i + 1}</i><span>{s}</span></li>
            ))}
          </ol>
        )}

        {/* ---------- 0. guidelines ---------- */}
        {step === 0 && (
          <div className="guide">
            <div className="gtabs" role="tablist">
              {Object.entries(GUIDE).map(([k, g]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setSeen((s) => ({ ...s, [k]: true })); }}>
                  {g.icon} {g.title}{seen[k] && k !== tab && <em>✓</em>}
                </button>
              ))}
            </div>
            <div className="gbody">
              {tab === "instructions" && (
                <>
                  <ol className="gsteps">{GUIDE.instructions.steps.map(([t, x], i) => <li key={t}><i>{i + 1}</i><div><b>{t}</b><p>{x}</p></div></li>)}</ol>
                  <div className="gdd">
                    <div><h4>✅ We accept</h4><ul>{GUIDE.instructions.dos.map((x) => <li key={x}>{x}</li>)}</ul></div>
                    <div><h4>🚫 We don't accept</h4><ul>{GUIDE.instructions.donts.map((x) => <li key={x}>{x}</li>)}</ul></div>
                  </div>
                </>
              )}
              {tab === "privacy" && <ul className="gpoints">{GUIDE.privacy.points.map((x) => <li key={x}>{x}</li>)}</ul>}
              {tab === "terms" && <ul className="gpoints">{GUIDE.terms.points.map((x) => <li key={x}>{x}</li>)}</ul>}
            </div>
            {!allSeen && <p className="ghint">👆 Open all three tabs – Instructions, Privacy and Terms – to continue.</p>}
            <label className={"agree" + (allSeen ? "" : " off")}>
              <input type="checkbox" checked={agree} disabled={!allSeen} onChange={(e) => setAgree(e.target.checked)} />
              <span>I have read the instructions, privacy note and terms, and I agree.</span>
            </label>
          </div>
        )}

        {/* ---------- 1. details ---------- */}
        {step === 1 && (
          <div className="fgrid2">
            <Field label="Book title *" wide><input value={d.title} onChange={set("title")} placeholder="e.g. Katha Nilashailara" /></Field>
            <Field label="Author *"><input value={d.author} onChange={set("author")} placeholder="Author / writer" /></Field>
            <Field label="Language"><input value={d.lang} onChange={set("lang")} placeholder="Odia / English / Hindi" /></Field>
            <Field label="Category *">
              <select value={d.cat} onChange={(e) => { const c = CATEGORIES.find((x) => x.name === e.target.value); setD({ ...d, cat: c.name, sub: c.subs[0].name }); }}>
                {SELL_CATS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Type *"><select value={d.sub} onChange={set("sub")}>{subs.map((s) => <option key={s.name}>{s.name}</option>)}</select></Field>
            <Field label="Edition *" hint="As printed – e.g. 3rd edition"><input value={d.edition} onChange={set("edition")} placeholder="2nd edition" /></Field>
            <Field label="Printing / publishing year"><input value={d.year} onChange={set("year")} inputMode="numeric" maxLength={4} placeholder="2022" /></Field>
            <Field label="Publisher"><input value={d.publisher} onChange={set("publisher")} /></Field>
            <Field label="ISBN (optional)"><input value={d.isbn} onChange={set("isbn")} /></Field>
            <div className="fld wide">
              Condition *
              <div className="conds">
                {CONDITIONS.map(([c, t]) => (
                  <button type="button" key={c} className={d.condition === c ? "on" : ""} onClick={() => setD({ ...d, condition: c })}><b>{c}</b><small>{t}</small></button>
                ))}
              </div>
            </div>
            <Field label="Printed MRP (₹) *"><input value={d.mrp} onChange={set("mrp")} inputMode="numeric" /></Field>
            <Field label="Your expected price (₹) *" hint={+d.mrp > 0 && +d.price > 0 ? `${Math.round((+d.price / +d.mrp) * 100)}% of MRP` : "Most used books sell at 40–60% of MRP"}><input value={d.price} onChange={set("price")} inputMode="numeric" /></Field>
            <Field label="Description" wide hint="Highlights, notes, missing items, anything buyers should know"><textarea rows="3" value={d.desc} onChange={set("desc")} /></Field>
          </div>
        )}

        {/* ---------- 2. photos ---------- */}
        {step === 2 && (
          <>
            <div className="pbar"><div><b>{photoCount}/6</b> photos added</div><i><u style={{ width: `${(photoCount / 6) * 100}%` }} /></i></div>
            <p className="phint">All 6 photos are required. Use daylight and a plain background – blurry photos are rejected.</p>
            <div className="pslots">
              {SELL_PHOTOS.map((s, i) => (
                <label key={s.k} className={"pslot" + (photos[s.k] ? " has" : "")}>
                  <input type="file" accept="image/*" hidden onChange={(e) => { pick(s.k, e.target.files?.[0]); e.target.value = ""; }} />
                  {photos[s.k] ? <img src={photos[s.k]} alt={s.label} /> : <span className="pplus">{busyPhoto === s.k ? "…" : "＋"}</span>}
                  <span className="pcap"><b>{i + 1}. {s.label}</b><small>{busyPhoto === s.k ? "Processing…" : photos[s.k] ? "Tap to replace" : s.hint}</small></span>
                  {photos[s.k] && <button type="button" className="prm" aria-label={`Remove ${s.label}`} onClick={(e) => { e.preventDefault(); setPhotos((p) => { const n = { ...p }; delete n[s.k]; return n; }); }}>✕</button>}
                </label>
              ))}
            </div>
          </>
        )}

        {/* ---------- 3. pickup & price ---------- */}
        {step === 3 && (
          <div className="fgrid2">
            <div className="fld wide sec">📍 Pickup address <small>Only our team sees this.</small></div>
            <Field label="Your name *"><input value={d.name} onChange={set("name")} autoComplete="name" /></Field>
            <Field label="Phone / WhatsApp *"><input value={d.phone} onChange={(e) => { setD({ ...d, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }); setErr(""); }} inputMode="numeric" autoComplete="tel" /></Field>
            <Field label="Full address *" wide><textarea rows="2" value={d.address} onChange={set("address")} autoComplete="street-address" placeholder="House no., street, area" /></Field>
            <Field label="Landmark"><input value={d.landmark} onChange={set("landmark")} /></Field>
            <Field label="City / town *"><input value={d.city} onChange={set("city")} /></Field>
            <Field label="PIN code *"><input value={d.pin} onChange={(e) => { setD({ ...d, pin: e.target.value.replace(/\D/g, "").slice(0, 6) }); setErr(""); }} inputMode="numeric" autoComplete="postal-code" /></Field>
            <Field label="Preferred pickup time"><select value={d.slot} onChange={set("slot")}><option>Any time</option><option>Morning (9–12)</option><option>Afternoon (12–4)</option><option>Evening (4–8)</option></select></Field>
            <div className="fld wide sec">💸 Payout <small>We send your money here after the book is verified.</small></div>
            <Field label="Your UPI ID *" wide hint="e.g. 98xxxxxx10@okaxis"><input value={d.upi} onChange={set("upi")} autoCapitalize="off" /></Field>
          </div>
        )}

        {/* ---------- 4. review ---------- */}
        {step === 4 && (
          <div className="review">
            <div className="rv-photos">{SELL_PHOTOS.map((s) => <img key={s.k} src={photos[s.k]} alt={s.label} title={s.label} />)}</div>
            <h3>{d.title}</h3>
            <p className="muted">{d.author} · {d.lang} · {d.cat} › {d.sub}</p>
            <dl className="rv-grid">
              <div><dt>Edition</dt><dd>{d.edition}{d.year ? ` (${d.year})` : ""}</dd></div>
              <div><dt>Condition</dt><dd>{d.condition}</dd></div>
              <div><dt>MRP</dt><dd>{inr(d.mrp)}</dd></div>
              <div><dt>Your price</dt><dd><b>{inr(d.price)}</b></dd></div>
              <div className="w"><dt>Pickup</dt><dd>{d.name} · {d.phone}<br />{d.address}{d.landmark ? `, ${d.landmark}` : ""}, {d.city} – {d.pin}<br />{d.slot}</dd></div>
              <div className="w"><dt>Payout UPI</dt><dd>{d.upi}</dd></div>
              {SELL_FEE > 0 && <div className="w"><dt>Listing fee</dt><dd><b>{inr(SELL_FEE)}</b> – pay by QR right after submitting</dd></div>}
            </dl>
            <p className="phint">Our team reviews every listing. You'll get a notification when it is approved, or if anything needs changing.</p>
          </div>
        )}

        {/* ---------- 5. done ---------- */}
        {step === 5 && created && (
          <div className="pay-done">
            <div className="pay-tick"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg></div>
            <h3>Thank you! 🎉</h3>
            <p>Your request <b>#{created.id}</b> for <b>“{created.title}”</b> is submitted.</p>
            {SELL_FEE > 0 && live?.payment?.status === "Awaiting" ? (
              <>
                <p className="pay-note">Pay the {inr(SELL_FEE)} listing fee on the QR and submit your transaction ID to complete your request.</p>
                <button className="btn" onClick={() => setPay(true)}>Pay {inr(SELL_FEE)} by QR</button>
              </>
            ) : (
              <p className="pay-note">{SELL_FEE > 0 ? "We've got your payment ID – " : ""}Our team will review it and notify you here once it's approved. Track it anytime in <b>Account → My listings</b>.</p>
            )}
          </div>
        )}

        {err && <p className="err" role="alert">{err}</p>}
        {step > 0 && step < 5 && <button className="lnk clr" onClick={() => { if (window.confirm("Clear everything you entered?")) reset(); }}>Clear draft</button>}
      </Modal>

      {pay && created && (
        <PaymentModal
          amount={SELL_FEE}
          title={`Listing fee · ${created.id}`}
          note="listing fee"
          prevTxn={live?.payment?.txn}
          rejected={live?.payment?.status === "Rejected" ? live.payment.reason || true : false}
          onSubmit={(t) => submitPayment("listing", created.id, t)}
          onClose={() => setPay(false)}
        />
      )}
    </>
  );
}
