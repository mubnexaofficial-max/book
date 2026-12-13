import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import AuthShell from "@/components/auth/AuthShell";
import PasswordInput from "@/components/ui/PasswordInput";

export default function AdminLogin() {
  const { adminLogin } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ u: "", p: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    const m = await adminLogin(f.u.trim(), f.p);
    setBusy(false);
    m ? setErr(m) : nav("/admin");
  };

  return (
    <AuthShell admin title="Admin sign in" sub="Authorised staff only.">
      <form onSubmit={submit} className="af">
        <label>Username<input required autoComplete="username" value={f.u} onChange={(e) => setF({ ...f, u: e.target.value })} /></label>
        <label>Password<PasswordInput autoComplete="current-password" value={f.p} onChange={(e) => setF({ ...f, p: e.target.value })} /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn big" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </AuthShell>
  );
}
