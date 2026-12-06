import { useState } from 'react'
import PullStringLamp from './PullStringLamp.jsx'
import './LoginPage.css'

const REMEMBER_KEY = 'museotanaw_remembered_user'

export default function LoginPage({
  onLogin,
  isStaging = false,
  brandName = 'MuseoTanaw',
  tagline = 'Smart Curation. Preserved Heritage.',
  subTagline = 'Cataloging history, illuminating every artifact.',
}) {
  const [isLit, setIsLit] = useState(false)
  const [username, setUsername] = useState(() => localStorage.getItem(REMEMBER_KEY) || '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem(REMEMBER_KEY)))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [forgotNotice, setForgotNotice] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const cleanUser = username.trim()
    if (!cleanUser || !password) {
      setError('Please enter both your username and password.')
      return
    }

    setSubmitting(true)
    setError('')
    setForgotNotice(false)

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, cleanUser)
      } else {
        localStorage.removeItem(REMEMBER_KEY)
      }
      await onLogin(cleanUser, password)
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={`login-page ${isLit ? 'lamp-on' : 'lamp-off'}`}>
      <div className="login-bg-glow" aria-hidden="true" />

      <div className="login-shell">
        {/* Left-Side Visual Workspace */}
        <section className="workspace-panel" aria-label="Interactive lamp workspace">
          <div className="brand-header">
            <div className="brand-badge">
              <span className="brand-dot" />
              <span>IT304 Museum System</span>
            </div>
            <h2 className="brand-name">{brandName}</h2>
            <p className="brand-tagline">{tagline}</p>
            <p className="brand-subtagline">{subTagline}</p>
          </div>

          <PullStringLamp isLit={isLit} onToggle={() => setIsLit((prev) => !prev)} />
        </section>

        {/* Right-Side Glassmorphism Login Card (revealed when lamp is ON) */}
        <section
          className="auth-panel"
          aria-label="Login form"
          aria-hidden={!isLit}
        >
          <div className="glass-card">
            {isStaging && <div className="staging-pill">STAGING: dev branch</div>}

            <div className="card-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>

            <h1 className="card-title">Welcome Back!</h1>
            <p className="card-subtitle">Sign in to continue to your account</p>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              {forgotNotice && (
                <div className="auth-info" role="status">
                  Please contact your museum system administrator or instructor to reset your curator password.
                </div>
              )}

              <div className="input-group">
                <label htmlFor="login_username">Username</label>
                <div className="input-box">
                  <span className="input-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="login_username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="login_password">Password</label>
                <div className="input-box">
                  <span className="input-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="login_password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="toggle-pw"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="remember-check">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="forgot-link"
                  onClick={() => setForgotNotice((prev) => !prev)}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="login-btn" disabled={submitting}>
                {submitting ? (
                  <span className="btn-loading">
                    <span className="spinner" aria-hidden="true" />
                    Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="demo-credentials">
              <div>Curator: <code>admin</code> / <code>admin123</code></div>
              <div>Visitor (View Only): <code>visitor</code> / <code>visitor123</code></div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
