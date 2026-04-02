import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function validate() {
    if (!email.trim()) return "Email is required.";
    if (!/\S+@\S+\.\S+/.test(email)) return "Enter a valid email address.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    setError("");

    try {
      await axios.post(`${API_BASE}/auth/forgot-password`, {
        email: email.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // ── Success state ──────────────────────────────────────────
  if (submitted) {
    return (
      <div className="login-page">
        <div className="login-hero">
          <div className="hero-badge">Check Your Inbox</div>
          <h2>Email Sent</h2>
          <div className="breadcrumb-nav">
            <Link to="/">Home</Link>
            <span>Forgot Password</span>
          </div>
        </div>

        <div className="login-main" style={{ justifyContent: "center" }}>
          <div className="login-left" style={{ maxWidth: 480 }}>
            <div className="lg-success">
              <div className="lg-success-icon">
                <i className="fa fa-envelope" />
              </div>
              <h3>Reset Link Sent!</h3>
              <p>
                We've sent a password-reset link to{" "}
                <strong>{email}</strong>. Check your inbox (and spam
                folder) and follow the link to reset your password.
              </p>
              <Link to="/login" className="lg-success-btn">
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Form ───────────────────────────────────────────────────
  return (
    <div className="login-page">
      {/* Hero / breadcrumb — same pattern as Login */}
      <div className="login-hero">
        <div className="hero-badge">Account Recovery</div>
        <h2>Forgot Your Password?</h2>
        <div className="breadcrumb-nav">
          <Link to="/">Home</Link>
          <span>Forgot Password</span>
        </div>
      </div>

      <div className="login-main" style={{ justifyContent: "center" }}>
        <div className="login-left" style={{ maxWidth: 480 }}>
          <div className="form-header">
            <h3>Reset Password</h3>
            <p>
              Enter the email linked to your account and we'll send you a
              reset link.
            </p>
          </div>

          {error && (
            <div className="lg-api-error">
              <i className="fa fa-exclamation-circle" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Email field */}
            <div
              className={[
                "login-form-group",
                focused ? "is-focused" : "",
                error && !email.trim() ? "has-error" : "",
              ]
                .join(" ")
                .trim()}
            >
              <label htmlFor="fp-email">Email Address</label>
              <div className="login-input-wrapper">
                <i className="fa fa-envelope field-icon" />
                <input
                  className="login-input"
                  id="fp-email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  disabled={loading}
                />
              </div>
              {error && (
                <span className="lg-field-error">
                  <i className="fa fa-exclamation-circle" /> {error}
                </span>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              <span>
                {loading ? (
                  <>
                    <i className="fa fa-spinner fa-spin" /> Sending…
                  </>
                ) : (
                  <>
                    <i className="fa fa-paper-plane" /> Send Reset Link
                  </>
                )}
              </span>
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.9rem" }}>
            Remembered it?{" "}
            <Link to="/login" className="forgot-link">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;