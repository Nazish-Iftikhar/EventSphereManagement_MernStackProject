import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Token comes from the link: /reset-password?token=XXXX
  const token = searchParams.get("token") || "";

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [focused, setFocused] = useState("");
  const [showPass, setShowPass] = useState({ password: false, confirm: false });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // ── Simple Validation ─────────────────────────────────────────────
  function validate() {
    const errs = {};

    if (!formData.password) {
      errs.password = "Password is required.";
    } else if (formData.password.length > 8) {
      errs.password = "Password must be maximum 8 characters.";
    }
    // No minimum length requirement

    if (!formData.confirmPassword) {
      errs.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = "Passwords do not match.";
    }

    return errs;
  }

  // ── Handlers ───────────────────────────────────────────────
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
  }

  function fieldClass(field) {
    return [
      "login-form-group",
      focused === field ? "is-focused" : "",
      errors[field] ? "has-error" : "",
    ]
      .join(" ")
      .trim();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");

    if (!token) {
      setApiError("Invalid or missing reset token. Please request a new link.");
      return;
    }

    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/reset-password`, {
        token,
        password: formData.password,
      });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          "Failed to reset password. The link may have expired."
      );
    } finally {
      setLoading(false);
    }
  }

  // ── Success state ──────────────────────────────────────────
  if (success) {
    return (
      <div className="login-page">
        <div className="login-hero">
          <div className="hero-badge">All Done</div>
          <h2>Password Reset</h2>
          <div className="breadcrumb-nav">
            <Link to="/">Home</Link>
            <span>Reset Password</span>
          </div>
        </div>

        <div className="login-main" style={{ justifyContent: "center" }}>
          <div className="login-left" style={{ maxWidth: 480 }}>
            <div className="lg-success">
              <div className="lg-success-icon">
                <i className="fa fa-check" />
              </div>
              <h3>Password Updated!</h3>
              <p>
                Your password has been reset successfully. You'll be
                redirected to Sign In in a moment…
              </p>
              <Link to="/login" className="lg-success-btn">
                Sign In Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Invalid / missing token guard ──────────────────────────
  if (!token) {
    return (
      <div className="login-page">
        <div className="login-hero">
          <div className="hero-badge">Error</div>
          <h2>Invalid Link</h2>
          <div className="breadcrumb-nav">
            <Link to="/">Home</Link>
            <span>Reset Password</span>
          </div>
        </div>

        <div className="login-main" style={{ justifyContent: "center" }}>
          <div className="login-left" style={{ maxWidth: 480 }}>
            <div className="lg-api-error" style={{ marginTop: "1rem" }}>
              <i className="fa fa-exclamation-circle" /> No reset token
              found. Please use the link from your email or request a new
              one.
            </div>
            <p style={{ textAlign: "center", marginTop: "1.25rem" }}>
              <Link to="/forgot-password" className="forgot-link">
                Request a new reset link
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Main form ──────────────────────────────────────────────
  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="hero-badge">Almost There</div>
        <h2>Set a New Password</h2>
        <div className="breadcrumb-nav">
          <Link to="/">Home</Link>
          <span>Reset Password</span>
        </div>
      </div>

      <div className="login-main" style={{ justifyContent: "center" }}>
        <div className="login-left" style={{ maxWidth: 480 }}>
          <div className="form-header">
            <h3>Create New Password</h3>
            <p>Choose a password (maximum 8 characters).</p>
          </div>

          {apiError && (
            <div className="lg-api-error">
              <i className="fa fa-exclamation-circle" /> {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* New Password */}
            <div className={fieldClass("password")}>
              <label htmlFor="rp-password">New Password</label>
              <div className="login-input-wrapper">
                <i className="fa fa-lock field-icon" />
                <input
                  className="login-input"
                  id="rp-password"
                  name="password"
                  type={showPass.password ? "text" : "password"}
                  placeholder="Maximum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused("")}
                  disabled={loading}
                  maxLength={8} // Enforce max 8 chars at input level
                />
                <button
                  type="button"
                  className="toggle-pass"
                  tabIndex={-1}
                  aria-label="Toggle password visibility"
                  onClick={() =>
                    setShowPass((p) => ({ ...p, password: !p.password }))
                  }
                >
                  <i
                    className={`fa ${
                      showPass.password ? "fa-eye-slash" : "fa-eye"
                    }`}
                  />
                </button>
              </div>

              {/* Character counter */}
              {formData.password.length > 0 && (
                <div style={{ marginTop: "0.5rem", fontSize: "0.78rem", color: "#666" }}>
                  {formData.password.length}/8 characters
                </div>
              )}

              {errors.password && (
                <span className="lg-field-error">
                  <i className="fa fa-exclamation-circle" /> {errors.password}
                </span>
              )}
            </div>

            {/* Confirm Password */}
            <div className={fieldClass("confirmPassword")}>
              <label htmlFor="rp-confirm">Confirm New Password</label>
              <div className="login-input-wrapper">
                <i className="fa fa-lock field-icon" />
                <input
                  className="login-input"
                  id="rp-confirm"
                  name="confirmPassword"
                  type={showPass.confirm ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onFocus={() => setFocused("confirmPassword")}
                  onBlur={() => setFocused("")}
                  disabled={loading}
                  maxLength={8} // Also limit confirm field
                />
                <button
                  type="button"
                  className="toggle-pass"
                  tabIndex={-1}
                  aria-label="Toggle confirm password visibility"
                  onClick={() =>
                    setShowPass((p) => ({ ...p, confirm: !p.confirm }))
                  }
                >
                  <i
                    className={`fa ${
                      showPass.confirm ? "fa-eye-slash" : "fa-eye"
                    }`}
                  />
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="lg-field-error">
                  <i className="fa fa-exclamation-circle" />{" "}
                  {errors.confirmPassword}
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
                    <i className="fa fa-spinner fa-spin" /> Updating…
                  </>
                ) : (
                  <>
                    <i className="fa fa-key" /> Reset Password
                  </>
                )}
              </span>
            </button>
          </form>

          <p
            style={{
              textAlign: "center",
              marginTop: "1.25rem",
              fontSize: "0.9rem",
            }}
          >
            <Link to="/login" className="forgot-link">
              ← Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;