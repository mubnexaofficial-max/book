import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import AuthShell from "@/components/auth/AuthShell";
import PasswordInput from "@/components/ui/PasswordInput";

export default function Login() {
  const { login } = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ id: "", pass: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const from = loc.state?.from || "/account";

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    const m = await login(f.id.trim(), f.pass);
    setBusy(false);
    m ? setErr(m) : nav(from, { replace: true });
  };

  return (
    <AuthShell title="Welcome back" sub="Login to track orders, save wishlist and review books." alt={<>New here? <Link to="/register">Create an account</Link></>}>
      <form onSubmit={submit} className="af">
        <label>Phone or email<input required autoComplete="username" placeholder="e.g. 9876543210" value={f.id} onChange={(e) => setF({ ...f, id: e.target.value })} /></label>
        <label>Password<PasswordInput autoComplete="current-password" value={f.pass} onChange={(e) => setF({ ...f, pass: e.target.value })} /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn big" disabled={busy}>{busy ? "Signing in…" : "Login"}</button>
      </form>
    </AuthShell>
  );
}
