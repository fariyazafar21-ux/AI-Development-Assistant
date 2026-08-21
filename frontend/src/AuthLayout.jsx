function IconDoc() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

/**
 * Shared shell for Login/Register — a dark branding panel on the left
 * (headline + a small floating "product glimpse" card, Linear-style)
 * and a light form panel on the right. Collapses to form-only on mobile.
 */
function AuthLayout({ eyebrow, headline, subtitle, children }) {
  return (
    <div className="auth-split">
      <div className="auth-panel-dark">
        <div className="auth-panel-content">
          <div className="auth-logo">
            <span className="auth-logo-mark">⚙</span> DevAssist
          </div>

          {eyebrow && <div className="auth-eyebrow">{eyebrow}</div>}
          <h1 className="auth-headline">{headline}</h1>
          <p className="auth-subtitle">{subtitle}</p>

          <div className="auth-mock-card">
            <div className="auth-mock-tabs">
              <span className="auth-mock-tab active">functional.test</span>
              <span className="auth-mock-tab">api.test</span>
              <span className="auth-mock-tab">security.md</span>
            </div>
            <div className="auth-mock-body">
              <div className="auth-mock-line">
                <IconDoc /> <span>FT-01 — Login with valid credentials</span>
              </div>
              <div className="auth-mock-line dim">
                <span className="auth-mock-dot" /> Expected: redirected to dashboard
              </div>
              <div className="auth-mock-line">
                <IconDoc /> <span>FT-02 — Reject invalid password</span>
              </div>
              <div className="auth-mock-line dim">
                <span className="auth-mock-dot" /> Expected: 401 with clear error
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel-form">
        <div className="auth-form-card">{children}</div>
      </div>
    </div>
  );
}

export default AuthLayout;