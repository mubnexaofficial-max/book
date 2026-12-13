import { useEffect, useRef, useState } from "react";
import Modal from "@/components/ui/Modal";
import { PAY } from "@/config/env";
import { inr, validTxn } from "@/utils/format";

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/**
 * QR payment (no payment gateway).
 * 1. QR opens with a countdown 2. customer pays in any UPI app 3. types the transaction ID
 * 4. onSubmit(txn) saves it → admin verifies → customer gets a notification.
 * onSubmit must return "" on success or an error message.
 */
export default function PaymentModal({ amount, title, note, onSubmit, onClose, prevTxn, rejected }) {
  const total = PAY.windowSec;
  const [left, setLeft] = useState(total);
  const [txn, setTxn] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef();

  useEffect(() => {
    if (done) return;
    timer.current = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer.current);
  }, [done]);

  const expired = left <= 0;
  const pct = left / total;
  const R = 26, C = 2 * Math.PI * R;
  const upiLink = `upi://pay?pa=${encodeURIComponent(PAY.upi)}&pn=${encodeURIComponent(PAY.name)}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(title)}`;

  const copy = async (text, k) => {
    try { await navigator.clipboard.writeText(text); setCopied(k); setTimeout(() => setCopied(""), 1500); } catch { /* blocked */ }
  };

  const submit = async (e) => {
    e.preventDefault();
    const t = txn.trim();
    if (!validTxn(t)) return setErr("Enter the 12-digit UPI transaction / UTR number from your payment app.");
    setBusy(true);
    const msg = await onSubmit(t);
    setBusy(false);
    if (msg) return setErr(msg);
    setErr("");
    setDone(true);
  };

  if (done)
    return (
      <Modal title="Payment submitted" onClose={onClose} z={2} size="sm"
        footer={<button className="btn big" onClick={onClose}>Done</button>}>
        <div className="pay-done">
          <div className="pay-tick"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg></div>
          <h3>Thank you! 🙏</h3>
          <p>We've received your transaction ID <b className="mono">{txn.trim()}</b> for <b>{inr(amount)}</b>.</p>
          <p className="pay-note">Our team will verify the payment shortly. You'll get a notification here the moment it's approved.</p>
        </div>
      </Modal>
    );

  return (
    <Modal title="Pay with QR" sub={title} onClose={onClose} z={2} size="md">
      <div className="pay">
        <div className="pay-amt">
          <small>Amount to pay</small>
          <b>{inr(amount)}</b>
          <div className={"pay-timer" + (left < 60 && !expired ? " low" : "")} aria-live="off">
            <svg viewBox="0 0 60 60" width="54" height="54">
              <circle cx="30" cy="30" r={R} className="trk" />
              <circle cx="30" cy="30" r={R} className="bar" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
            </svg>
            <span>{expired ? "0:00" : mmss(left)}</span>
          </div>
        </div>

        {rejected && <p className="err">Your previous transaction ID{prevTxn ? ` (${prevTxn})` : ""} could not be verified{rejected === true ? "" : `: ${rejected}`}. Please pay again if needed and submit the correct ID.</p>}

        <div className={"pay-qr" + (expired ? " expired" : "")}>
          <img src={PAY.qr} alt={`UPI QR code of ${PAY.name}`} />
          {!expired && <i className="scan" />}
          {expired && (
            <div className="pay-exp">
              <b>QR expired</b>
              <small>For your safety the QR closes after {Math.round(total / 60)} minutes.</small>
              <button className="btn sm" onClick={() => setLeft(total)}>🔄 Open QR again</button>
            </div>
          )}
        </div>

        <div className="pay-to">
          <span>Pay to <b>{PAY.name}</b></span>
          <button className="lnk" onClick={() => copy(PAY.upi, "upi")}>{copied === "upi" ? "Copied ✓" : `${PAY.upi} · Copy`}</button>
        </div>

        <a className="btn big pay-app only-m" href={upiLink}>📲 Open UPI app &amp; pay {inr(amount)}</a>

        <ol className="pay-steps">
          <li>Scan the QR with <b>PhonePe, GPay, Paytm</b> or any UPI app{" "}<span className="only-m">(or tap the button above)</span>.</li>
          <li>Pay exactly <b>{inr(amount)}</b>{note ? ` – ${note}` : ""}.</li>
          <li>Copy the <b>Transaction ID / UTR</b> (12 digits) from the success screen.</li>
          <li>Paste it below and submit.</li>
        </ol>

        <form className="pay-form" onSubmit={submit}>
          <label>
            Transaction ID / UTR number
            <input value={txn} onChange={(e) => { setTxn(e.target.value.replace(/\s/g, "")); setErr(""); }} placeholder="e.g. 412345678901" inputMode="text" autoComplete="off" maxLength={22} className="mono" required />
          </label>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn big" disabled={busy}>{busy ? "Submitting…" : "✅ I've paid – submit ID"}</button>
          <small className="center-t">Admin verifies every payment. Wrong or fake IDs are rejected.</small>
        </form>
      </div>
    </Modal>
  );
}
