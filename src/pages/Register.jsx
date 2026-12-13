import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import AuthShell from "@/components/auth/AuthShell";
import PasswordInput from "@/components/ui/PasswordInput";

export default function Register() {
  const { register } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", phone: "", email: "", pass: "", pass2: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (f.pass !== f.pass2) return setErr("Passwords do not match");
    setBusy(true); setErr("");
    const { pass2, ...u } = f; // eslint-disable-line no-unused-vars
    const m = await register({ ...u, name: u.name.trim(), email: u.email.trim().toLowerCase() });
    setBusy(false);
    m ? setErr(m) : nav("/account");
  };

  return (
    <AuthShell title="Create your account" sub="Join BooksTroupe in under a minute." alt={<>Already registered? <Link to="/login">Login</Link></>}>
      <form onSubmit={submit} className="af">
        <label>Full name<input required autoComplete="name" placeholder="Your name" value={f.name} onChange={set("name")} /></label>
        <div className="two">
          <label>WhatsApp number<input required inputMode="numeric" pattern="[0-9]{10}" title="10 digit number" autoComplete="tel" placeholder="10 digits" value={f.phone} onChange={set("phone")} /></label>
          <label>Email<input required type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={set("email")} /></label>
        </div>
        <div className="two">
          <label>Password<PasswordInput minLength={6} autoComplete="new-password" placeholder="Min 6 characters" value={f.pass} onChange={set("pass")} /></label>
          <label>Confirm password<PasswordInput minLength={6} autoComplete="new-password" placeholder="Repeat password" value={f.pass2} onChange={set("pass2")} /></label>
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn big" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
      </form>
    </AuthShell>
  );
}
