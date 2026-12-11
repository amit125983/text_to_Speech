import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/errors";
import ErrorMessage from "../components/ErrorMessage";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(await getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="auth">
      <h2>{isRegister ? "Create account" : "Login"}</h2>
      {isRegister && (
        <input
          placeholder="Name"
          value={form.name}
          onChange={set("name")}
          required
        />
      )}
      <input
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={set("email")}
        required
      />
      <input
        type="password"
        placeholder="Password (min 8 characters)"
        value={form.password}
        onChange={set("password")}
        required
        minLength={8}
      />
      <ErrorMessage message={error} />
      <button disabled={busy}>
        {busy ? "Please wait..." : isRegister ? "Register" : "Login"}
      </button>
      <p>
        {isRegister ? (
          <>
            Already have an account? <Link to="/login">Login</Link>
          </>
        ) : (
          <>
            Don't have an account? <Link to="/register">Create an account</Link>
          </>
        )}
      </p>
    </form>
  );
}
