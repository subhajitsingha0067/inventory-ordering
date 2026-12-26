import { useState } from "react";
import { apiRequest } from "./api.js";

function AuthPage({ mode, navigate, initialMessage }) {
  const isRegistering = mode === "register";
  const [message, setMessage] = useState(initialMessage || "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = {
      email: form.get("email"),
      password: form.get("password"),
    };
    if (isRegistering) body.name = form.get("name");

    setLoading(true);
    try {
      const result = await apiRequest(isRegistering ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: JSON.stringify(body),
      });

      if (isRegistering) {
        navigate("/login", "Account created. Log in to continue.");
        return;
      }

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));
      navigate("/products");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <header className="page-header auth-header">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Products and orders</h1>
          <p className="page-intro">Sign in to browse products and manage your listings.</p>
        </div>
      </header>

      <section className="panel auth-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR ACCOUNT</p>
            <h2>{isRegistering ? "Create an account" : "Welcome back"}</h2>
          </div>
        </div>
        <form className="auth-form auth-form-page" onSubmit={handleSubmit}>
          {isRegistering && <label>Name<input name="name" placeholder="Your name" required /></label>}
          <label>Email<input name="email" type="email" placeholder="you@example.com" required /></label>
          <label>Password<input name="password" type="password" placeholder="At least 6 characters" minLength="6" required /></label>
          <div className="form-actions">
            <button type="submit" className="button button-primary" disabled={loading}>
              {loading ? "Please wait…" : isRegistering ? "Create account" : "Log in"}
            </button>
            <button
              type="button"
              className="button button-link"
              onClick={() => navigate(isRegistering ? "/login" : "/register")}
            >
              {isRegistering ? "Already registered? Log in" : "Create an account"}
            </button>
          </div>
        </form>
        {message && <p className="inline-message">{message}</p>}
      </section>
    </main>
  );
}

export default AuthPage;
