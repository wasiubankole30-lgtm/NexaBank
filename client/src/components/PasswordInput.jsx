import { useState } from "react";

export default function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <div className="pw">
      <input {...props} type={show ? "text" : "password"} className="form-control form-control-sm" />
      <button type="button" onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {show && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}
