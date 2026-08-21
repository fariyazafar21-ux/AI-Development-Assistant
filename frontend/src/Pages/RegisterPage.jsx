import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../ToastProvider";
import AuthLayout from "../AuthLayout";

function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("developer");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  async function handleRegister(e) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
        showToast(data.error, "error");
        return;
      }

      setSuccess(true);
      showToast("Account created! Redirecting to login...", "success");
      setTimeout(() => navigate("/login"), 1500);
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
      eyebrow="Get started"
      headline="Join your team's workspace."
      subtitle="Analyze requirements and generate test suites in minutes — not days."
    >
      <h2>Create your account</h2>
      <p className="auth-form-subtitle">Pick the role that matches your work</p>

      <form onSubmit={handleRegister}>
        <div className="auth-field">
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
            autoComplete="email"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-password">Password</label>
          <div className="auth-input-wrap">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input"
              autoComplete="new-password"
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

        <div className="auth-field">
          <label htmlFor="register-role">Role</label>
          <select
            id="register-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="auth-select"
          >
            <option value="developer">Developer</option>
            <option value="qa">QA</option>
            <option value="manager">Manager</option>
          </select>
        </div>

        <button type="submit" className="analyze-button auth-submit" disabled={isLoading}>
          {isLoading ? "Creating account..." : "Register"}
        </button>

        {error && <p className="auth-inline-error">{error}</p>}
        {success && <p className="auth-inline-success">Account created! Redirecting to login...</p>}
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;