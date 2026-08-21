import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../ToastProvider";
import AuthLayout from "../AuthLayout";

const HOME_ROUTE_BY_ROLE = {
  developer: "/",
  qa: "/tester",
};

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
        showToast(data.error, "error");
        return;
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);

      showToast("Welcome back!", "success");
      navigate(HOME_ROUTE_BY_ROLE[data.role] || "/");
    } catch (err) {
      const message = "Something went wrong. Please try again.";
      setError(message);
      showToast(message, "error");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Sign in"
      headline="Turn requirements into shippable specs."
      subtitle="AI-powered requirement analysis and test generation, built for software teams who ship fast."
    >
      <h2>Welcome back</h2>
      <p className="auth-form-subtitle">Log in to continue to your workspace</p>

      <form onSubmit={handleLogin}>
        <div className="auth-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
            autoComplete="email"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="auth-input-wrap">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword((s) => !s)}
              tabIndex={-1}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button type="submit" className="analyze-button auth-submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Log in"}
        </button>

        {error && <p className="auth-inline-error">{error}</p>}
      </form>

      <p className="auth-switch">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;