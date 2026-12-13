import { useState } from "react";

export default function PasswordInput({ value, onChange, placeholder = "Password", minLength, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input
        required
        minLength={minLength}
        autoComplete={autoComplete}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      <button type="button" className="eye" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
        {show ? "🙈" : "👁️"}
      </button>
    </div>
  );
}
