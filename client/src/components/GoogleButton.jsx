import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";

export default function GoogleButton({ text = "signin_with" }) {
  const { googleLogin } = useAuth();
  const box = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const render = () => {
      if (!box.current) return;
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: ({ credential }) =>
          googleLogin(credential).catch((err) => setError(getErrorMessage(err))),
      });
      box.current.innerHTML = "";
      window.google.accounts.id.renderButton(box.current, { theme: "outline", size: "large", text, width: 280 });
    };

    if (window.google?.accounts) return render();

    let script = document.getElementById("gsi");
    if (!script) {
      script = document.createElement("script");
      script.id = "gsi";
      script.src = "https://accounts.google.com/gsi/client";
      document.body.appendChild(script);
    }
    script.addEventListener("load", render);
    return () => script.removeEventListener("load", render);
  }, []);

  return (
    <div className="mt-2">
      <div className="text-center text-muted mb-2">or</div>
      {error && <div className="alert alert-danger">{error}</div>}
      <div ref={box} className="d-flex justify-content-center" />
    </div>
  );
}
