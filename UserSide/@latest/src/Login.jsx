import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./assets/Login.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ========== SUB-COMPONENTS (outside Login to prevent remount on re-render) ==========

function FieldError({ msg }) {
  return msg ? (
    <span className="lg-field-error">
      <i className="fa fa-exclamation-circle" /> {msg}
    </span>
  ) : null;
}

function SuccessState() {
  return (
    <div className="lg-success">
      <div className="lg-success-icon">
        <i className="fa fa-check" />
      </div>
      <h3>Welcome Back!</h3>
      <p>You've signed in successfully. Redirecting you now…</p>
      <Link to="/" className="lg-success-btn">
        Go to Dashboard
      </Link>
    </div>
  );
}

function EmailField({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
  return (
    <div className={getFieldClassName("email")}>
      <label htmlFor="email">Email Address</label>
      <div className="login-input-wrapper">
        <i className="fa fa-envelope field-icon" />
        <input
          className="login-input"
          id="email"
          name="email"
          type="email"
          placeholder="john@example.com"
          value={formData.email}
          onChange={handleChange}
          onFocus={() => handleFocus("email")}
          onBlur={handleBlur}
          disabled={loading}
        />
      </div>
      <FieldError msg={errors.email} />
    </div>
  );
}

function PasswordField({ formData, errors, loading, showPass, handleChange, handleFocus, handleBlur, togglePasswordVisibility, getFieldClassName }) {
  return (
    <div className={getFieldClassName("password")}>
      <label htmlFor="password">Password</label>
      <div className="login-input-wrapper">
        <i className="fa fa-lock field-icon" />
        <input
          className="login-input"
          id="password"
          name="password"
          type={showPass ? "text" : "password"}
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          onFocus={() => handleFocus("password")}
          onBlur={handleBlur}
          disabled={loading}
        />
        <button
          type="button"
          className="toggle-pass"
          tabIndex={-1}
          aria-label="Toggle password visibility"
          onClick={togglePasswordVisibility}
        >
          <i className={`fa ${showPass ? "fa-eye-slash" : "fa-eye"}`} />
        </button>
      </div>
      <FieldError msg={errors.password} />
    </div>
  );
}

function RememberMeAndForgotPassword({ formData, handleRememberMeClick }) {
  return (
    <div className="login-meta-row">
      <div className="remember-group" onClick={handleRememberMeClick}>
        <div className={`login-checkbox${formData.rememberMe ? " checked" : ""}`} />
        <span>Remember me</span>
      </div>
      <Link to="/forgot-password" className="forgot-link">
        Forgot password?
      </Link>
    </div>
  );
}

function SubmitButton({ loading }) {
  return (
    <button type="submit" className="login-submit-btn" disabled={loading}>
      <span>
        {loading ? (
          <><i className="fa fa-spinner fa-spin" /> Signing In…</>
        ) : (
          <><i className="fa fa-sign-in" /> Sign In</>
        )}
      </span>
    </button>
  );
}

function SocialButton({ href, icon, iconClass, text }) {
  return (
    <a href={href} className="social-btn" onClick={(e) => e.preventDefault()}>
      <i className={`fa ${icon} ${iconClass}`} /> {text}
    </a>
  );
}

function SocialLogin() {
  return (
    <>
      <div className="or-divider">
        <span>OR CONTINUE WITH</span>
      </div>
      <div className="social-login">
        <SocialButton href="#" icon="fa-google" iconClass="google-icon" text="Google" />
        <SocialButton href="#" icon="fa-facebook-f" iconClass="fb-icon" text="Facebook" />
      </div>
    </>
  );
}

function StatCard({ number, label }) {
  return (
    <div className="stat-card">
      <span className="stat-num">{number}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function LoginStats() {
  const stats = [
    { num: "40+", label: "Speakers" },
    { num: "5K+", label: "Attendees" },
    { num: "3",   label: "Days" },
    { num: "20+", label: "Workshops" }
  ];

  return (
    <div className="login-stats">
      {stats.map(({ num, label }) => (
        <StatCard key={label} number={num} label={label} />
      ))}
    </div>
  );
}

function Testimonial() {
  return (
    <div className="login-quote">
      <p>
        "Attending this event was a career-defining experience. The
        connections I made and the insights I gained were absolutely
        invaluable."
      </p>
      <div className="quote-author">
        <div className="author-avatar">S</div>
        <div className="author-info">
          <span>Sara Mitchell</span>
          <small>Product Lead · Attended 2024</small>
        </div>
      </div>
    </div>
  );
}

function RightInfoPanel() {
  return (
    <div className="login-right">
      <div className="right-content">
        <div className="event-logo">
          <i className="fa fa-ticket" />
        </div>
        <h2>The Event You Don't Want to Miss</h2>
        <p>
          Sign in to manage your tickets, view the schedule, and connect
          with thousands of attendees from around the world.
        </p>
        <LoginStats />
        <Testimonial />
      </div>
    </div>
  );
}

function HeroBreadcrumb() {
  return (
    <div className="login-hero">
      <div className="hero-badge">Welcome Back</div>
      <h2>Sign In to Your Account</h2>
      <div className="breadcrumb-nav">
        <Link to="/">Home</Link>
        <span>Login</span>
      </div>
    </div>
  );
}

// ========== MAIN COMPONENT ==========
function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });

  const [focused, setFocused]   = useState("");
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  // SESSION WORK ADDED - Check for pending session registration on mount
  useEffect(() => {
    const pendingSession = localStorage.getItem('pendingSessionRegistration');
    if (pendingSession) {
      console.log('Pending session registration found:', pendingSession);
    }
  }, []);

  function validateForm(data) {
    const errs = {};
    if (!data.email.trim()) {
      errs.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      errs.email = "Enter a valid email address.";
    }
    if (!data.password) {
      errs.password = "Password is required.";
    }
    return errs;
  }

  function hasError(field) {
    return !!errors[field];
  }

  function getFieldClassName(field) {
    return [
      "login-form-group",
      focused === field ? "is-focused" : "",
      hasError(field) ? "has-error" : ""
    ].join(" ").trim();
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
  }

  function handleFocus(field) { setFocused(field); }
  function handleBlur()       { setFocused(""); }

  function handleRememberMeClick() {
    if (!loading) setFormData((prev) => ({ ...prev, rememberMe: !prev.rememberMe }));
  }

  function togglePasswordVisibility() {
    setShowPass((prev) => !prev);
  }

  function getRedirectPath(role) {
    switch (role) {
      case "exhibitor": return "/exhibitor/dashboard";
      case "admin":     return "/admin/dashboard";
      default:          return "/";
    }
  }

  // SESSION WORK ADDED - Function to auto-register for session after login
  const autoRegisterForSession = async (token) => {
    const pendingSessionId = localStorage.getItem('pendingSessionRegistration');
    if (pendingSessionId) {
      try {
        console.log('Auto-registering for session:', pendingSessionId);
        await axios.post(`${API_BASE}/session/register`, 
          { sessionId: pendingSessionId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('Successfully auto-registered for session');
        localStorage.removeItem('pendingSessionRegistration');
        // Show success notification (optional)
        setTimeout(() => {
          alert('Successfully registered for the session!');
        }, 500);
      } catch (error) {
        console.error('Failed to auto-register for session:', error);
        // Don't remove the pending registration so user can try again
      }
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");

    const errs = validateForm(formData);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, {
        email: formData.email.trim(),
        password: formData.password
      });

      console.log('Login response:', response.data);

      const storage = formData.rememberMe ? localStorage : sessionStorage;
      
      // Store token
      if (response.data.token) {
        storage.setItem("token", response.data.token);
      }

      // Store user - check different possible structures
      const user = response.data.data || response.data.user || response.data;
      if (user) {
        console.log('User being stored:', user);
        storage.setItem("user", JSON.stringify(user));
      }

      // SESSION WORK ADDED - Auto register for session if there's a pending registration
      if (response.data.token && user?.role === 'attendee') {
        await autoRegisterForSession(response.data.token);
      }

      setSuccess(true);
      const path = getRedirectPath(user?.role);
      setTimeout(() => navigate(path), 1800);
    } catch (err) {
      console.error('Login error:', err);
      setApiError(
        err.response?.data?.message ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // Shared props for field components
  const fieldProps = {
    formData, errors, focused, loading,
    handleChange, handleFocus, handleBlur, getFieldClassName
  };

  return (
    <div className="login-page">
      <HeroBreadcrumb />

      <div className="login-main">
        {/* Left — form panel */}
        <div className="login-left">
          {success ? (
            <SuccessState />
          ) : (
            <>
              <div className="form-header">
                <h3>Sign In</h3>
                <p>Don't have an account? <Link to="/signup">Create one free</Link></p>
              </div>

              {apiError && (
                <div className="lg-api-error">
                  <i className="fa fa-exclamation-circle" /> {apiError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <EmailField {...fieldProps} />
                <PasswordField
                  {...fieldProps}
                  showPass={showPass}
                  togglePasswordVisibility={togglePasswordVisibility}
                />
                <RememberMeAndForgotPassword
                  formData={formData}
                  loading={loading}
                  handleRememberMeClick={handleRememberMeClick}
                />
                <SubmitButton loading={loading} />
                <SocialLogin />
              </form>
            </>
          )}
        </div>

        {/* Right — info panel */}
        <RightInfoPanel />
      </div>
    </div>
  );
}

export default Login;



// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./assets/Login.css";

// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// // ========== SUB-COMPONENTS (outside Login to prevent remount on re-render) ==========

// function FieldError({ msg }) {
//   return msg ? (
//     <span className="lg-field-error">
//       <i className="fa fa-exclamation-circle" /> {msg}
//     </span>
//   ) : null;
// }

// function SuccessState() {
//   return (
//     <div className="lg-success">
//       <div className="lg-success-icon">
//         <i className="fa fa-check" />
//       </div>
//       <h3>Welcome Back!</h3>
//       <p>You've signed in successfully. Redirecting you now…</p>
//       <Link to="/" className="lg-success-btn">
//         Go to Dashboard
//       </Link>
//     </div>
//   );
// }

// function EmailField({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
//   return (
//     <div className={getFieldClassName("email")}>
//       <label htmlFor="email">Email Address</label>
//       <div className="login-input-wrapper">
//         <i className="fa fa-envelope field-icon" />
//         <input
//           className="login-input"
//           id="email"
//           name="email"
//           type="email"
//           placeholder="john@example.com"
//           value={formData.email}
//           onChange={handleChange}
//           onFocus={() => handleFocus("email")}
//           onBlur={handleBlur}
//           disabled={loading}
//         />
//       </div>
//       <FieldError msg={errors.email} />
//     </div>
//   );
// }

// function PasswordField({ formData, errors, loading, showPass, handleChange, handleFocus, handleBlur, togglePasswordVisibility, getFieldClassName }) {
//   return (
//     <div className={getFieldClassName("password")}>
//       <label htmlFor="password">Password</label>
//       <div className="login-input-wrapper">
//         <i className="fa fa-lock field-icon" />
//         <input
//           className="login-input"
//           id="password"
//           name="password"
//           type={showPass ? "text" : "password"}
//           placeholder="Enter your password"
//           value={formData.password}
//           onChange={handleChange}
//           onFocus={() => handleFocus("password")}
//           onBlur={handleBlur}
//           disabled={loading}
//         />
//         <button
//           type="button"
//           className="toggle-pass"
//           tabIndex={-1}
//           aria-label="Toggle password visibility"
//           onClick={togglePasswordVisibility}
//         >
//           <i className={`fa ${showPass ? "fa-eye-slash" : "fa-eye"}`} />
//         </button>
//       </div>
//       <FieldError msg={errors.password} />
//     </div>
//   );
// }

// function RememberMeAndForgotPassword({ formData, handleRememberMeClick }) {
//   return (
//     <div className="login-meta-row">
//       <div className="remember-group" onClick={handleRememberMeClick}>
//         <div className={`login-checkbox${formData.rememberMe ? " checked" : ""}`} />
//         <span>Remember me</span>
//       </div>
//       <Link to="/forgot-password" className="forgot-link">
//         Forgot password?
//       </Link>
//     </div>
//   );
// }

// function SubmitButton({ loading }) {
//   return (
//     <button type="submit" className="login-submit-btn" disabled={loading}>
//       <span>
//         {loading ? (
//           <><i className="fa fa-spinner fa-spin" /> Signing In…</>
//         ) : (
//           <><i className="fa fa-sign-in" /> Sign In</>
//         )}
//       </span>
//     </button>
//   );
// }

// function SocialButton({ href, icon, iconClass, text }) {
//   return (
//     <a href={href} className="social-btn" onClick={(e) => e.preventDefault()}>
//       <i className={`fa ${icon} ${iconClass}`} /> {text}
//     </a>
//   );
// }

// function SocialLogin() {
//   return (
//     <>
//       <div className="or-divider">
//         <span>OR CONTINUE WITH</span>
//       </div>
//       <div className="social-login">
//         <SocialButton href="#" icon="fa-google" iconClass="google-icon" text="Google" />
//         <SocialButton href="#" icon="fa-facebook-f" iconClass="fb-icon" text="Facebook" />
//       </div>
//     </>
//   );
// }

// function StatCard({ number, label }) {
//   return (
//     <div className="stat-card">
//       <span className="stat-num">{number}</span>
//       <span className="stat-label">{label}</span>
//     </div>
//   );
// }

// function LoginStats() {
//   const stats = [
//     { num: "40+", label: "Speakers" },
//     { num: "5K+", label: "Attendees" },
//     { num: "3",   label: "Days" },
//     { num: "20+", label: "Workshops" }
//   ];

//   return (
//     <div className="login-stats">
//       {stats.map(({ num, label }) => (
//         <StatCard key={label} number={num} label={label} />
//       ))}
//     </div>
//   );
// }

// function Testimonial() {
//   return (
//     <div className="login-quote">
//       <p>
//         "Attending this event was a career-defining experience. The
//         connections I made and the insights I gained were absolutely
//         invaluable."
//       </p>
//       <div className="quote-author">
//         <div className="author-avatar">S</div>
//         <div className="author-info">
//           <span>Sara Mitchell</span>
//           <small>Product Lead · Attended 2024</small>
//         </div>
//       </div>
//     </div>
//   );
// }

// function RightInfoPanel() {
//   return (
//     <div className="login-right">
//       <div className="right-content">
//         <div className="event-logo">
//           <i className="fa fa-ticket" />
//         </div>
//         <h2>The Event You Don't Want to Miss</h2>
//         <p>
//           Sign in to manage your tickets, view the schedule, and connect
//           with thousands of attendees from around the world.
//         </p>
//         <LoginStats />
//         <Testimonial />
//       </div>
//     </div>
//   );
// }

// function HeroBreadcrumb() {
//   return (
//     <div className="login-hero">
//       <div className="hero-badge">Welcome Back</div>
//       <h2>Sign In to Your Account</h2>
//       <div className="breadcrumb-nav">
//         <Link to="/">Home</Link>
//         <span>Login</span>
//       </div>
//     </div>
//   );
// }

// // ========== MAIN COMPONENT ==========
// function Login() {
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     email: "",
//     password: "",
//     rememberMe: false
//   });

//   const [focused, setFocused]   = useState("");
//   const [errors, setErrors]     = useState({});
//   const [apiError, setApiError] = useState("");
//   const [loading, setLoading]   = useState(false);
//   const [success, setSuccess]   = useState(false);
//   const [showPass, setShowPass] = useState(false);

//   function validateForm(data) {
//     const errs = {};
//     if (!data.email.trim()) {
//       errs.email = "Email is required.";
//     } else if (!/\S+@\S+\.\S+/.test(data.email)) {
//       errs.email = "Enter a valid email address.";
//     }
//     if (!data.password) {
//       errs.password = "Password is required.";
//     }
//     return errs;
//   }

//   function hasError(field) {
//     return !!errors[field];
//   }

//   function getFieldClassName(field) {
//     return [
//       "login-form-group",
//       focused === field ? "is-focused" : "",
//       hasError(field) ? "has-error" : ""
//     ].join(" ").trim();
//   }

//   function handleChange(e) {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
//     if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
//     if (apiError) setApiError("");
//   }

//   function handleFocus(field) { setFocused(field); }
//   function handleBlur()       { setFocused(""); }

//   function handleRememberMeClick() {
//     if (!loading) setFormData((prev) => ({ ...prev, rememberMe: !prev.rememberMe }));
//   }

//   function togglePasswordVisibility() {
//     setShowPass((prev) => !prev);
//   }

//   function getRedirectPath(role) {
//     switch (role) {
//       case "exhibitor": return "/exhibitor/dashboard";
//       case "admin":     return "/admin/dashboard";
//       default:          return "/";
//     }
//   }

//   async function handleSubmit(e) {
//     e.preventDefault();
//     setApiError("");

//     const errs = validateForm(formData);
//     if (Object.keys(errs).length) { setErrors(errs); return; }

//     setLoading(true);
//     try {
//       const { data } = await axios.post(`${API_BASE}/auth/login`, {
//         email: formData.email.trim(),
//         password: formData.password
//       });

//       const storage = formData.rememberMe ? localStorage : sessionStorage;
//       if (data.token) storage.setItem("token", data.token);

//       const user = data.data || data.user;
//       if (user) storage.setItem("user", JSON.stringify(user));

//       setSuccess(true);
//       const path = getRedirectPath(user?.role);
//       setTimeout(() => navigate(path), 1800);
//     } catch (err) {
//       setApiError(
//         err.response?.data?.message ||
//         "Invalid email or password. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   // Shared props for field components
//   const fieldProps = {
//     formData, errors, focused, loading,
//     handleChange, handleFocus, handleBlur, getFieldClassName
//   };

//   return (
//     <div className="login-page">
//       <HeroBreadcrumb />

//       <div className="login-main">
//         {/* Left — form panel */}
//         <div className="login-left">
//           {success ? (
//             <SuccessState />
//           ) : (
//             <>
//               <div className="form-header">
//                 <h3>Sign In</h3>
//                 <p>Don't have an account? <Link to="/signup">Create one free</Link></p>
//               </div>

//               {apiError && (
//                 <div className="lg-api-error">
//                   <i className="fa fa-exclamation-circle" /> {apiError}
//                 </div>
//               )}

//               <form onSubmit={handleSubmit} noValidate>
//                 <EmailField {...fieldProps} />
//                 <PasswordField
//                   {...fieldProps}
//                   showPass={showPass}
//                   togglePasswordVisibility={togglePasswordVisibility}
//                 />
//                 <RememberMeAndForgotPassword
//                   formData={formData}
//                   loading={loading}
//                   handleRememberMeClick={handleRememberMeClick}
//                 />
//                 <SubmitButton loading={loading} />
//                 <SocialLogin />
//               </form>
//             </>
//           )}
//         </div>

//         {/* Right — info panel */}
//         <RightInfoPanel />
//       </div>
//     </div>
//   );
// }

// export default Login;


