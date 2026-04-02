
// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./assets/SignUp.css";

// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// // ========== SUB-COMPONENTS (outside SignUp to prevent remount on re-render) ==========

// function FieldError({ msg }) {
//   return msg ? (
//     <span className="su-field-error">
//       <i className="fa fa-exclamation-circle" /> {msg}
//     </span>
//   ) : null;
// }

// function PerkItem({ icon, text }) {
//   return (
//     <li>
//       <span className="perk-icon">
//         <i className={`fa ${icon}`} />
//       </span>
//       {text}
//     </li>
//   );
// }

// function LeftInfoPanel() {
//   return (
//     <div className="signup-left">
//       <div className="left-content">
//         <div className="event-logo">
//           <i className="fa fa-calendar" />
//         </div>

//         <h2>Join Us at the Biggest Event of the Year</h2>
//         <p>
//           Get exclusive access to world-class speakers, workshops, and
//           networking opportunities. Register today and be part of something
//           extraordinary.
//         </p>

//         <ul className="event-perks">
//           <PerkItem icon="fa-microphone" text="40+ World-Class Speakers" />
//           <PerkItem icon="fa-users" text="Exclusive Networking Sessions" />
//           <PerkItem icon="fa-star" text="Premium Workshop Access" />
//           <PerkItem icon="fa-certificate" text="Certificate of Attendance" />
//         </ul>

//         <div className="event-dates">
//           <div className="date-icon">
//             <i className="fa fa-calendar-o" />
//           </div>
//           <div className="date-info">
//             <span>Event Date</span>
//             <p>15 – 17 August, 2025 · New York</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function SuccessState() {
//   return (
//     <div className="su-success">
//       <div className="su-success-icon">
//         <i className="fa fa-check" />
//       </div>
//       <h3>Account Created!</h3>
//       <p>Welcome aboard. Redirecting you to sign in…</p>
//       <Link to="/login" className="su-success-btn">
//         Sign In Now
//       </Link>
//     </div>
//   );
// }

// function NameFields({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
//   const fields = [
//     { id: "firstName", label: "First Name", placeholder: "John" },
//     { id: "lastName", label: "Last Name", placeholder: "Doe" }
//   ];

//   return (
//     <div className="form-row">
//       {fields.map(({ id, label, placeholder }) => (
//         <div className={getFieldClassName(id)} key={id}>
//           <label htmlFor={id}>{label}</label>
//           <div className="input-wrapper">
//             <i className="fa fa-user" />
//             <input
//               className="signup-input"
//               id={id}
//               name={id}
//               type="text"
//               placeholder={placeholder}
//               value={formData[id]}
//               onChange={handleChange}
//               onFocus={() => handleFocus(id)}
//               onBlur={handleBlur}
//               disabled={loading}
//             />
//           </div>
//           <FieldError msg={errors[id]} />
//         </div>
//       ))}
//     </div>
//   );
// }

// function EmailField({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
//   return (
//     <div className={getFieldClassName("email")}>
//       <label htmlFor="email">Email Address</label>
//       <div className="input-wrapper">
//         <i className="fa fa-envelope" />
//         <input
//           className="signup-input"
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

// function PasswordFields({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
//   const fields = [
//     { id: "password", label: "Password", placeholder: "Min. 6 characters" },
//     { id: "confirmPassword", label: "Confirm Password", placeholder: "Repeat password" }
//   ];

//   return (
//     <div className="form-row">
//       {fields.map(({ id, label, placeholder }) => (
//         <div className={getFieldClassName(id)} key={id}>
//           <label htmlFor={id}>{label}</label>
//           <div className="input-wrapper">
//             <i className="fa fa-lock" />
//             <input
//               className="signup-input"
//               id={id}
//               name={id}
//               type="password"
//               placeholder={placeholder}
//               value={formData[id]}
//               onChange={handleChange}
//               onFocus={() => handleFocus(id)}
//               onBlur={handleBlur}
//               disabled={loading}
//             />
//           </div>
//           <FieldError msg={errors[id]} />
//         </div>
//       ))}
//     </div>
//   );
// }

// function RoleOption({ value, icon, name, description, checked, onChange, disabled }) {
//   return (
//     <div className="role-card-option">
//       <input
//         type="radio"
//         id={`role-${value}`}
//         name="role"
//         value={value}
//         checked={checked}
//         onChange={onChange}
//         disabled={disabled}
//       />
//       <label htmlFor={`role-${value}`}>
//         <span className="role-card-icon">
//           <i className={`fa ${icon}`} />
//         </span>
//         <span className="role-card-text">
//           <span className="role-card-name">{name}</span>
//           <span className="role-card-desc">{description}</span>
//         </span>
//       </label>
//     </div>
//   );
// }

// function RoleSelector({ formData, loading, handleChange }) {
//   const roles = [
//     { value: "attendee", icon: "fa-user", name: "Attendee", description: "Attend sessions, network & learn" },
//     { value: "exhibitor", icon: "fa-building", name: "Exhibitor", description: "Showcase your brand & products" }
//   ];

//   return (
//     <div className="form-group">
//       <label className="su-section-label">Register As</label>
//       <div className="role-card-selector">
//         {roles.map(({ value, icon, name, description }) => (
//           <RoleOption
//             key={value}
//             value={value}
//             icon={icon}
//             name={name}
//             description={description}
//             checked={formData.role === value}
//             onChange={handleChange}
//             disabled={loading}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }

// function TermsCheckbox({ formData, errors, loading, handleChange, handleCheckboxClick }) {
//   const hasTermsError = !!errors.agreeTerms;

//   return (
//     <div className={`checkbox-group${hasTermsError ? " has-error" : ""}`}>
//       <input
//         type="checkbox"
//         id="agreeTerms"
//         name="agreeTerms"
//         checked={formData.agreeTerms}
//         onChange={handleChange}
//         disabled={loading}
//       />
//       <div
//         className={`custom-checkbox${formData.agreeTerms ? " checked" : ""}`}
//         onClick={handleCheckboxClick}
//       />
//       <div className="checkbox-text">
//         <label htmlFor="agreeTerms" onClick={handleCheckboxClick}>
//           I agree to the <Link to="/terms">Terms of Service</Link> and{" "}
//           <Link to="/privacy">Privacy Policy</Link>
//         </label>
//         <FieldError msg={errors.agreeTerms} />
//       </div>
//     </div>
//   );
// }

// function SocialButton({ href, icon, iconClass, text }) {
//   return (
//     <a href={href} className="social-btn" onClick={(e) => e.preventDefault()}>
//       <i className={`fa ${icon} ${iconClass}`} /> {text}
//     </a>
//   );
// }

// function SocialSignUp() {
//   return (
//     <>
//       <div className="or-divider">
//         <span>OR SIGN UP WITH</span>
//       </div>
//       <div className="social-signup">
//         <SocialButton href="#" icon="fa-google" iconClass="google-icon" text="Google" />
//         <SocialButton href="#" icon="fa-facebook-f" iconClass="fb-icon" text="Facebook" />
//       </div>
//     </>
//   );
// }

// function SubmitButton({ loading }) {
//   return (
//     <button type="submit" className="signup-submit-btn" disabled={loading}>
//       <span>
//         {loading ? (
//           <><i className="fa fa-spinner fa-spin" /> Creating Account…</>
//         ) : (
//           <><i className="fa fa-ticket" /> Register Now</>
//         )}
//       </span>
//     </button>
//   );
// }

// // ========== MAIN COMPONENT ==========
// function SignUp() {
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     role: "attendee",
//     agreeTerms: false
//   });

//   const [focused, setFocused] = useState("");
//   const [errors, setErrors] = useState({});
//   const [apiError, setApiError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState(false);

//   function validateForm(data) {
//     const errs = {};
//     if (!data.firstName.trim()) errs.firstName = "First name is required.";
//     if (!data.lastName.trim()) errs.lastName = "Last name is required.";
//     if (!data.email.trim()) {
//       errs.email = "Email is required.";
//     } else if (!/\S+@\S+\.\S+/.test(data.email)) {
//       errs.email = "Enter a valid email address.";
//     }
//     if (!data.password) {
//       errs.password = "Password is required.";
//     } else if (data.password.length < 6) {
//       errs.password = "Password must be at least 6 characters.";
//     }
//     if (data.password !== data.confirmPassword) {
//       errs.confirmPassword = "Passwords do not match.";
//     }
//     if (!data.agreeTerms) {
//       errs.agreeTerms = "You must accept the terms to continue.";
//     }
//     return errs;
//   }

//   function hasError(field) {
//     return !!errors[field];
//   }

//   function getFieldClassName(field) {
//     return ["form-group", focused === field ? "is-focused" : "", hasError(field) ? "has-error" : ""]
//       .join(" ")
//       .trim();
//   }

//   function handleChange(e) {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
//     if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
//     if (apiError) setApiError("");
//   }

//   function handleFocus(field) { setFocused(field); }
//   function handleBlur() { setFocused(""); }

//   function handleCheckboxClick() {
//     if (!loading) setFormData((prev) => ({ ...prev, agreeTerms: !prev.agreeTerms }));
//   }

//   async function handleSubmit(e) {
//     e.preventDefault();
//     setApiError("");
//     const errs = validateForm(formData);
//     if (Object.keys(errs).length) { setErrors(errs); return; }

//     setLoading(true);
//     try {
//       await axios.post(`${API_BASE}/auth/register`, {
//         name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
//         email: formData.email.trim(),
//         password: formData.password,
//         role: formData.role,
//         phone: ""
//       });
//       setSuccess(true);
//       setTimeout(() => navigate("/login"), 2200);
//     } catch (err) {
//       setApiError(err.response?.data?.message || "Registration failed. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   // Shared props passed down to field components
//   const fieldProps = { formData, errors, focused, loading, handleChange, handleFocus, handleBlur, getFieldClassName };

//   return (
//     <div className="signup-page">
//       <div className="signup-hero">
//         <div className="hero-badge">Join The Event</div>
//         <h2>Create Your Account</h2>
//         <div className="breadcrumb-nav">
//           <Link to="/">Home</Link>
//           <span>Sign Up</span>
//         </div>
//       </div>

//       <div className="signup-main">
//         <LeftInfoPanel />

//         <div className="signup-right">
//           {success ? (
//             <SuccessState />
//           ) : (
//             <>
//               <div className="form-header">
//                 <h3>
//                   Create {formData.role === "exhibitor" ? "Exhibitor" : "Attendee"} Account
//                 </h3>
//                 <p>Already have an account? <Link to="/login">Sign In</Link></p>
//               </div>

//               {apiError && (
//                 <div className="su-api-error">
//                   <i className="fa fa-exclamation-circle" /> {apiError}
//                 </div>
//               )}

//               <form onSubmit={handleSubmit} noValidate>
//                 <NameFields {...fieldProps} />
//                 <EmailField {...fieldProps} />
//                 <PasswordFields {...fieldProps} />
//                 <RoleSelector formData={formData} loading={loading} handleChange={handleChange} />
//                 <TermsCheckbox
//                   formData={formData}
//                   errors={errors}
//                   loading={loading}
//                   handleChange={handleChange}
//                   handleCheckboxClick={handleCheckboxClick}
//                 />
//                 <SubmitButton loading={loading} />
//                 <SocialSignUp />
//               </form>
//             </>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default SignUp;




// // import React, { useState } from "react";
// // import { Link, useNavigate } from "react-router-dom";
// // import axios from "axios";
// // import "./assets/SignUp.css";

// // const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// // function SignUp() {
// //   const navigate = useNavigate();

// //   // ========== STATE INITIALIZATION ==========
// //   const [formData, setFormData] = useState({
// //     firstName: "",
// //     lastName: "",
// //     email: "",
// //     password: "",
// //     confirmPassword: "",
// //     role: "attendee",
// //     agreeTerms: false
// //   });

// //   const [focused, setFocused] = useState("");
// //   const [errors, setErrors] = useState({});
// //   const [apiError, setApiError] = useState("");
// //   const [loading, setLoading] = useState(false);
// //   const [success, setSuccess] = useState(false);

// //   // ========== HELPER FUNCTIONS ==========
// //   function validateForm(data) {
// //     const errs = {};

// //     if (!data.firstName.trim()) {
// //       errs.firstName = "First name is required.";
// //     }

// //     if (!data.lastName.trim()) {
// //       errs.lastName = "Last name is required.";
// //     }

// //     if (!data.email.trim()) {
// //       errs.email = "Email is required.";
// //     } else if (!/\S+@\S+\.\S+/.test(data.email)) {
// //       errs.email = "Enter a valid email address.";
// //     }

// //     if (!data.password) {
// //       errs.password = "Password is required.";
// //     } else if (data.password.length < 6) {
// //       errs.password = "Password must be at least 6 characters.";
// //     }

// //     if (data.password !== data.confirmPassword) {
// //       errs.confirmPassword = "Passwords do not match.";
// //     }

// //     if (!data.agreeTerms) {
// //       errs.agreeTerms = "You must accept the terms to continue.";
// //     }

// //     return errs;
// //   }

// //   function hasError(field) {
// //     return !!errors[field];
// //   }

// //   // ========== EVENT HANDLERS ==========
// //   function handleChange(e) {
// //     const { name, value, type, checked } = e.target;

// //     setFormData((prev) => ({
// //       ...prev,
// //       [name]: type === "checkbox" ? checked : value
// //     }));

// //     // Clear field error when user types
// //     if (errors[name]) {
// //       setErrors((prev) => ({ ...prev, [name]: "" }));
// //     }

// //     if (apiError) {
// //       setApiError("");
// //     }
// //   }

// //   function handleFocus(field) {
// //     setFocused(field);
// //   }

// //   function handleBlur() {
// //     setFocused("");
// //   }

// //   function handleCheckboxClick() {
// //     if (!loading) {
// //       setFormData((prev) => ({ ...prev, agreeTerms: !prev.agreeTerms }));
// //     }
// //   }

// //   async function handleSubmit(e) {
// //     e.preventDefault();
// //     setApiError("");

// //     // Validate form
// //     const errs = validateForm(formData);
// //     if (Object.keys(errs).length) {
// //       setErrors(errs);
// //       return;
// //     }

// //     setLoading(true);

// //     try {
// //       await axios.post(`${API_BASE}/auth/register`, {
// //         name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
// //         email: formData.email.trim(),
// //         password: formData.password,
// //         role: formData.role,
// //         phone: ""
// //       });

// //       setSuccess(true);
// //       setTimeout(() => navigate("/login"), 2200);
// //     } catch (err) {
// //       setApiError(
// //         err.response?.data?.message || "Registration failed. Please try again."
// //       );
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   // ========== RENDER HELPERS ==========
// //   function FieldError({ msg }) {
// //     return msg ? (
// //       <span className="su-field-error">
// //         <i className="fa fa-exclamation-circle" /> {msg}
// //       </span>
// //     ) : null;
// //   }

// //   function getFieldClassName(field) {
// //     return [
// //       "form-group",
// //       focused === field ? "is-focused" : "",
// //       hasError(field) ? "has-error" : ""
// //     ]
// //       .join(" ")
// //       .trim();
// //   }

// //   // ========== SUB-COMPONENTS ==========
// //   function LeftInfoPanel() {
// //     return (
// //       <div className="signup-left">
// //         <div className="left-content">
// //           <div className="event-logo">
// //             <i className="fa fa-calendar" />
// //           </div>

// //           <h2>Join Us at the Biggest Event of the Year</h2>
// //           <p>
// //             Get exclusive access to world-class speakers, workshops, and
// //             networking opportunities. Register today and be part of something
// //             extraordinary.
// //           </p>

// //           <ul className="event-perks">
// //             <PerkItem icon="fa-microphone" text="40+ World-Class Speakers" />
// //             <PerkItem icon="fa-users" text="Exclusive Networking Sessions" />
// //             <PerkItem icon="fa-star" text="Premium Workshop Access" />
// //             <PerkItem icon="fa-certificate" text="Certificate of Attendance" />
// //           </ul>

// //           <div className="event-dates">
// //             <div className="date-icon">
// //               <i className="fa fa-calendar-o" />
// //             </div>
// //             <div className="date-info">
// //               <span>Event Date</span>
// //               <p>15 – 17 August, 2025 · New York</p>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     );
// //   }

// //   function PerkItem({ icon, text }) {
// //     return (
// //       <li>
// //         <span className="perk-icon">
// //           <i className={`fa ${icon}`} />
// //         </span>
// //         {text}
// //       </li>
// //     );
// //   }

// //   function SuccessState() {
// //     return (
// //       <div className="su-success">
// //         <div className="su-success-icon">
// //           <i className="fa fa-check" />
// //         </div>
// //         <h3>Account Created!</h3>
// //         <p>Welcome aboard. Redirecting you to sign in…</p>
// //         <Link to="/login" className="su-success-btn">
// //           Sign In Now
// //         </Link>
// //       </div>
// //     );
// //   }

// //   function NameFields() {
// //     const fields = [
// //       { id: "firstName", label: "First Name", placeholder: "John" },
// //       { id: "lastName", label: "Last Name", placeholder: "Doe" }
// //     ];

// //     return (
// //       <div className="form-row">
// //         {fields.map(({ id, label, placeholder }) => (
// //           <div className={getFieldClassName(id)} key={id}>
// //             <label htmlFor={id}>{label}</label>
// //             <div className="input-wrapper">
// //               <i className="fa fa-user" />
// //               <input
// //                 className="signup-input"
// //                 id={id}
// //                 name={id}
// //                 type="text"
// //                 placeholder={placeholder}
// //                 value={formData[id]}
// //                 onChange={handleChange}
// //                 onFocus={() => handleFocus(id)}
// //                 onBlur={handleBlur}
// //                 disabled={loading}
// //               />
// //             </div>
// //             <FieldError msg={errors[id]} />
// //           </div>
// //         ))}
// //       </div>
// //     );
// //   }

// //   function EmailField() {
// //     return (
// //       <div className={getFieldClassName("email")}>
// //         <label htmlFor="email">Email Address</label>
// //         <div className="input-wrapper">
// //           <i className="fa fa-envelope" />
// //           <input
// //             className="signup-input"
// //             id="email"
// //             name="email"
// //             type="email"
// //             placeholder="john@example.com"
// //             value={formData.email}
// //             onChange={handleChange}
// //             onFocus={() => handleFocus("email")}
// //             onBlur={handleBlur}
// //             disabled={loading}
// //           />
// //         </div>
// //         <FieldError msg={errors.email} />
// //       </div>
// //     );
// //   }

// //   function PasswordFields() {
// //     const fields = [
// //       {
// //         id: "password",
// //         label: "Password",
// //         placeholder: "Min. 6 characters"
// //       },
// //       {
// //         id: "confirmPassword",
// //         label: "Confirm Password",
// //         placeholder: "Repeat password"
// //       }
// //     ];

// //     return (
// //       <div className="form-row">
// //         {fields.map(({ id, label, placeholder }) => (
// //           <div className={getFieldClassName(id)} key={id}>
// //             <label htmlFor={id}>{label}</label>
// //             <div className="input-wrapper">
// //               <i className="fa fa-lock" />
// //               <input
// //                 className="signup-input"
// //                 id={id}
// //                 name={id}
// //                 type="password"
// //                 placeholder={placeholder}
// //                 value={formData[id]}
// //                 onChange={handleChange}
// //                 onFocus={() => handleFocus(id)}
// //                 onBlur={handleBlur}
// //                 disabled={loading}
// //               />
// //             </div>
// //             <FieldError msg={errors[id]} />
// //           </div>
// //         ))}
// //       </div>
// //     );
// //   }

// //   function RoleSelector() {
// //     const roles = [
// //       {
// //         value: "attendee",
// //         icon: "fa-user",
// //         name: "Attendee",
// //         description: "Attend sessions, network & learn"
// //       },
// //       {
// //         value: "exhibitor",
// //         icon: "fa-building",
// //         name: "Exhibitor",
// //         description: "Showcase your brand & products"
// //       }
// //     ];

// //     return (
// //       <div className="form-group">
// //         <label className="su-section-label">Register As</label>
// //         <div className="role-card-selector">
// //           {roles.map(({ value, icon, name, description }) => (
// //             <RoleOption
// //               key={value}
// //               value={value}
// //               icon={icon}
// //               name={name}
// //               description={description}
// //               checked={formData.role === value}
// //               onChange={handleChange}
// //               disabled={loading}
// //             />
// //           ))}
// //         </div>
// //       </div>
// //     );
// //   }

// //   function RoleOption({ value, icon, name, description, checked, onChange, disabled }) {
// //     return (
// //       <div className="role-card-option">
// //         <input
// //           type="radio"
// //           id={`role-${value}`}
// //           name="role"
// //           value={value}
// //           checked={checked}
// //           onChange={onChange}
// //           disabled={disabled}
// //         />
// //         <label htmlFor={`role-${value}`}>
// //           <span className="role-card-icon">
// //             <i className={`fa ${icon}`} />
// //           </span>
// //           <span className="role-card-text">
// //             <span className="role-card-name">{name}</span>
// //             <span className="role-card-desc">{description}</span>
// //           </span>
// //         </label>
// //       </div>
// //     );
// //   }

// //   function TermsCheckbox() {
// //     const hasTermsError = hasError("agreeTerms");

// //     return (
// //       <div className={`checkbox-group${hasTermsError ? " has-error" : ""}`}>
// //         <input
// //           type="checkbox"
// //           id="agreeTerms"
// //           name="agreeTerms"
// //           checked={formData.agreeTerms}
// //           onChange={handleChange}
// //           disabled={loading}
// //         />
// //         <div
// //           className={`custom-checkbox${formData.agreeTerms ? " checked" : ""}`}
// //           onClick={handleCheckboxClick}
// //         />
// //         <div className="checkbox-text">
// //           <label
// //             htmlFor="agreeTerms"
// //             onClick={handleCheckboxClick}
// //           >
// //             I agree to the <Link to="/terms">Terms of Service</Link> and{" "}
// //             <Link to="/privacy">Privacy Policy</Link>
// //           </label>
// //           <FieldError msg={errors.agreeTerms} />
// //         </div>
// //       </div>
// //     );
// //   }

// //   function SocialSignUp() {
// //     return (
// //       <>
// //         <div className="or-divider">
// //           <span>OR SIGN UP WITH</span>
// //         </div>

// //         <div className="social-signup">
// //           <SocialButton
// //             href="#"
// //             icon="fa-google"
// //             iconClass="google-icon"
// //             text="Google"
// //           />
// //           <SocialButton
// //             href="#"
// //             icon="fa-facebook-f"
// //             iconClass="fb-icon"
// //             text="Facebook"
// //           />
// //         </div>
// //       </>
// //     );
// //   }

// //   function SocialButton({ href, icon, iconClass, text }) {
// //     return (
// //       <a href={href} className="social-btn" onClick={(e) => e.preventDefault()}>
// //         <i className={`fa ${icon} ${iconClass}`} /> {text}
// //       </a>
// //     );
// //   }

// //   function SubmitButton() {
// //     return (
// //       <button type="submit" className="signup-submit-btn" disabled={loading}>
// //         <span>
// //           {loading ? (
// //             <>
// //               <i className="fa fa-spinner fa-spin" /> Creating Account…
// //             </>
// //           ) : (
// //             <>
// //               <i className="fa fa-ticket" /> Register Now
// //             </>
// //           )}
// //         </span>
// //       </button>
// //     );
// //   }

// //   function RegistrationForm() {
// //     return (
// //       <>
// //         <div className="form-header">
// //           <h3>
// //             Create {formData.role === "exhibitor" ? "Exhibitor" : "Attendee"}{" "}
// //             Account
// //           </h3>
// //           <p>
// //             Already have an account? <Link to="/login">Sign In</Link>
// //           </p>
// //         </div>

// //         {/* API Error Banner */}
// //         {apiError && (
// //           <div className="su-api-error">
// //             <i className="fa fa-exclamation-circle" />
// //             {apiError}
// //           </div>
// //         )}

// //         <form onSubmit={handleSubmit} noValidate>
// //           <NameFields />
// //           <EmailField />
// //           <PasswordFields />
// //           <RoleSelector />
// //           <TermsCheckbox />
// //           <SubmitButton />
// //           <SocialSignUp />
// //         </form>
// //       </>
// //     );
// //   }

// //   // ========== MAIN RENDER ==========
// //   return (
// //     <div className="signup-page">
// //       {/* Hero Breadcrumb */}
// //       <div className="signup-hero">
// //         <div className="hero-badge">Join The Event</div>
// //         <h2>Create Your Account</h2>
// //         <div className="breadcrumb-nav">
// //           <Link to="/">Home</Link>
// //           <span>Sign Up</span>
// //         </div>
// //       </div>

// //       <div className="signup-main">
// //         <LeftInfoPanel />

// //         <div className="signup-right">
// //           {success ? <SuccessState /> : <RegistrationForm />}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // export default SignUp;





import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./assets/SignUp.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ========== SUB-COMPONENTS ==========

function FieldError({ msg }) {
  return msg ? (
    <span className="su-field-error">
      <i className="fa fa-exclamation-circle" /> {msg}
    </span>
  ) : null;
}

function PerkItem({ icon, text }) {
  return (
    <li>
      <span className="perk-icon">
        <i className={`fa ${icon}`} />
      </span>
      {text}
    </li>
  );
}

function LeftInfoPanel() {
  return (
    <div className="signup-left">
      <div className="left-content">
        <div className="event-logo">
          <i className="fa fa-calendar" />
        </div>

        <h2>Join Us at the Biggest Event of the Year</h2>
        <p>
          Get exclusive access to world-class speakers, workshops, and
          networking opportunities. Register today and be part of something
          extraordinary.
        </p>

        <ul className="event-perks">
          <PerkItem icon="fa-microphone" text="40+ World-Class Speakers" />
          <PerkItem icon="fa-users" text="Exclusive Networking Sessions" />
          <PerkItem icon="fa-star" text="Premium Workshop Access" />
          <PerkItem icon="fa-certificate" text="Certificate of Attendance" />
        </ul>

        <div className="event-dates">
          <div className="date-icon">
            <i className="fa fa-calendar-o" />
          </div>
          <div className="date-info">
            <span>Event Date</span>
            <p>15 – 17 August, 2025 · New York</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SuccessState() {
  return (
    <div className="su-success">
      <div className="su-success-icon">
        <i className="fa fa-check" />
      </div>
      <h3>Account Created!</h3>
      <p>Welcome aboard. Redirecting you to sign in…</p>
      <Link to="/login" className="su-success-btn">
        Sign In Now
      </Link>
    </div>
  );
}

function NameFields({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
  const fields = [
    { id: "firstName", label: "First Name", placeholder: "John" },
    { id: "lastName", label: "Last Name", placeholder: "Doe" }
  ];

  return (
    <div className="form-row">
      {fields.map(({ id, label, placeholder }) => (
        <div className={getFieldClassName(id)} key={id}>
          <label htmlFor={id}>{label}</label>
          <div className="input-wrapper">
            <i className="fa fa-user" />
            <input
              className="signup-input"
              id={id}
              name={id}
              type="text"
              placeholder={placeholder}
              value={formData[id]}
              onChange={handleChange}
              onFocus={() => handleFocus(id)}
              onBlur={handleBlur}
              disabled={loading}
            />
          </div>
          <FieldError msg={errors[id]} />
        </div>
      ))}
    </div>
  );
}

function EmailField({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
  return (
    <div className={getFieldClassName("email")}>
      <label htmlFor="email">Email Address</label>
      <div className="input-wrapper">
        <i className="fa fa-envelope" />
        <input
          className="signup-input"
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

function PasswordFields({ formData, errors, loading, handleChange, handleFocus, handleBlur, getFieldClassName }) {
  const fields = [
    { id: "password", label: "Password", placeholder: "Min. 6 characters" },
    { id: "confirmPassword", label: "Confirm Password", placeholder: "Repeat password" }
  ];

  return (
    <div className="form-row">
      {fields.map(({ id, label, placeholder }) => (
        <div className={getFieldClassName(id)} key={id}>
          <label htmlFor={id}>{label}</label>
          <div className="input-wrapper">
            <i className="fa fa-lock" />
            <input
              className="signup-input"
              id={id}
              name={id}
              type="password"
              placeholder={placeholder}
              value={formData[id]}
              onChange={handleChange}
              onFocus={() => handleFocus(id)}
              onBlur={handleBlur}
              disabled={loading}
            />
          </div>
          <FieldError msg={errors[id]} />
        </div>
      ))}
    </div>
  );
}

function RoleOption({ value, icon, name, description, checked, onChange, disabled }) {
  return (
    <div className="role-card-option">
      <input
        type="radio"
        id={`role-${value}`}
        name="role"
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
      />
      <label htmlFor={`role-${value}`}>
        <span className="role-card-icon">
          <i className={`fa ${icon}`} />
        </span>
        <span className="role-card-text">
          <span className="role-card-name">{name}</span>
          <span className="role-card-desc">{description}</span>
        </span>
      </label>
    </div>
  );
}

function RoleSelector({ formData, loading, handleChange }) {
  // Check if we're in attendee-only mode (for session registration)
  const isAttendeeOnly = new URLSearchParams(window.location.search).get('role') === 'attendee';

  const roles = [
    { value: "attendee", icon: "fa-user", name: "Attendee", description: "Attend sessions, network & learn" }
  ];

  // Only add exhibitor option if not in attendee-only mode
  if (!isAttendeeOnly) {
    roles.push({
      value: "exhibitor",
      icon: "fa-building",
      name: "Exhibitor",
      description: "Showcase your brand & products"
    });
  }

  return (
    <div className="form-group">
      <label className="su-section-label">Register As</label>
      <div className="role-card-selector">
        {roles.map(({ value, icon, name, description }) => (
          <RoleOption
            key={value}
            value={value}
            icon={icon}
            name={name}
            description={description}
            checked={formData.role === value}
            onChange={handleChange}
            disabled={loading || (isAttendeeOnly && value === 'exhibitor')}
          />
        ))}
        {isAttendeeOnly && (
          <p style={{
            fontSize: '13px',
            color: '#666',
            marginTop: '10px',
            fontStyle: 'italic'
          }}>
            <i className="fa fa-info-circle"></i> You're registering to attend sessions. Exhibitor accounts can be created from the main signup page.
          </p>
        )}
      </div>
    </div>
  );
}

function TermsCheckbox({ formData, errors, loading, handleChange, handleCheckboxClick }) {
  const hasTermsError = !!errors.agreeTerms;

  return (
    <div className={`checkbox-group${hasTermsError ? " has-error" : ""}`}>
      <input
        type="checkbox"
        id="agreeTerms"
        name="agreeTerms"
        checked={formData.agreeTerms}
        onChange={handleChange}
        disabled={loading}
      />
      <div
        className={`custom-checkbox${formData.agreeTerms ? " checked" : ""}`}
        onClick={handleCheckboxClick}
      />
      <div className="checkbox-text">
        <label htmlFor="agreeTerms" onClick={handleCheckboxClick}>
          I agree to the <Link to="/terms">Terms of Service</Link> and{" "}
          <Link to="/privacy">Privacy Policy</Link>
        </label>
        <FieldError msg={errors.agreeTerms} />
      </div>
    </div>
  );
}

function SocialButton({ href, icon, iconClass, text }) {
  return (
    <a href={href} className="social-btn" onClick={(e) => e.preventDefault()}>
      <i className={`fa ${icon} ${iconClass}`} /> {text}
    </a>
  );
}

function SocialSignUp() {
  return (
    <>
      <div className="or-divider">
        <span>OR SIGN UP WITH</span>
      </div>
      <div className="social-signup">
        <SocialButton href="#" icon="fa-google" iconClass="google-icon" text="Google" />
        <SocialButton href="#" icon="fa-facebook-f" iconClass="fb-icon" text="Facebook" />
      </div>
    </>
  );
}

function SubmitButton({ loading }) {
  return (
    <button type="submit" className="signup-submit-btn" disabled={loading}>
      <span>
        {loading ? (
          <><i className="fa fa-spinner fa-spin" /> Creating Account…</>
        ) : (
          <><i className="fa fa-ticket" /> Register Now</>
        )}
      </span>
    </button>
  );
}

// ========== MAIN COMPONENT ==========
function SignUp() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "attendee",
    agreeTerms: false
  });

  const [focused, setFocused] = useState("");
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Handle URL parameters on component mount - SESSION WORK ADDED
  useEffect(() => {
    // Check URL for role parameter
    const queryParams = new URLSearchParams(window.location.search);
    const roleParam = queryParams.get('role');
    const redirectParam = queryParams.get('redirect');
    
    if (roleParam === 'attendee') {
      setFormData(prev => ({ ...prev, role: 'attendee' }));
      // Store redirect info for session registration
      if (redirectParam) {
        localStorage.setItem('signupRedirect', redirectParam);
      }
    }
    
    // Also check if there's a session to register for after login
    const redirectAfterLogin = localStorage.getItem('redirectAfterLogin');
    if (redirectAfterLogin) {
      try {
        const data = JSON.parse(redirectAfterLogin);
        if (data.action === 'register' && data.sessionId) {
          localStorage.setItem('sessionToRegister', data.sessionId);
        }
      } catch (e) {
        console.error('Error parsing redirectAfterLogin:', e);
      }
    }
  }, []);

  // Handle redirect after successful signup - SESSION WORK ADDED
  useEffect(() => {
    if (success) {
      const redirectTo = localStorage.getItem('signupRedirect');
      const sessionToRegister = localStorage.getItem('sessionToRegister');
      
      if (redirectTo) {
        localStorage.removeItem('signupRedirect');
        // If there's a session to register for, store it for after login
        if (sessionToRegister) {
          localStorage.setItem('pendingSessionRegistration', sessionToRegister);
          localStorage.removeItem('sessionToRegister');
        }
        setTimeout(() => navigate(`/${redirectTo}`), 2000);
      } else {
        setTimeout(() => navigate('/login'), 2200);
      }
    }
  }, [success, navigate]);

  function validateForm(data) {
    const errs = {};
    if (!data.firstName.trim()) errs.firstName = "First name is required.";
    if (!data.lastName.trim()) errs.lastName = "Last name is required.";
    if (!data.email.trim()) {
      errs.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      errs.email = "Enter a valid email address.";
    }
    if (!data.password) {
      errs.password = "Password is required.";
    } else if (data.password.length < 6) {
      errs.password = "Password must be at least 6 characters.";
    }
    if (data.password !== data.confirmPassword) {
      errs.confirmPassword = "Passwords do not match.";
    }
    if (!data.agreeTerms) {
      errs.agreeTerms = "You must accept the terms to continue.";
    }
    return errs;
  }

  function hasError(field) {
    return !!errors[field];
  }

  function getFieldClassName(field) {
    return ["form-group", focused === field ? "is-focused" : "", hasError(field) ? "has-error" : ""]
      .join(" ")
      .trim();
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
  }

  function handleFocus(field) { setFocused(field); }
  function handleBlur() { setFocused(""); }

  function handleCheckboxClick() {
    if (!loading) setFormData((prev) => ({ ...prev, agreeTerms: !prev.agreeTerms }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");
    const errs = validateForm(formData);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        phone: ""
      });
      setSuccess(true);
    } catch (err) {
      setApiError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Shared props passed down to field components
  const fieldProps = { formData, errors, focused, loading, handleChange, handleFocus, handleBlur, getFieldClassName };

  return (
    <div className="signup-page">
      <div className="signup-hero">
        <div className="hero-badge">Join The Event</div>
        <h2>Create Your Account</h2>
        <div className="breadcrumb-nav">
          <Link to="/">Home</Link>
          <span>Sign Up</span>
        </div>
      </div>

      <div className="signup-main">
        <LeftInfoPanel />

        <div className="signup-right">
          {success ? (
            <SuccessState />
          ) : (
            <>
              <div className="form-header">
                <h3>
                  Create {formData.role === "exhibitor" ? "Exhibitor" : "Attendee"} Account
                </h3>
                <p>Already have an account? <Link to="/login">Sign In</Link></p>
              </div>

              {apiError && (
                <div className="su-api-error">
                  <i className="fa fa-exclamation-circle" /> {apiError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <NameFields {...fieldProps} />
                <EmailField {...fieldProps} />
                <PasswordFields {...fieldProps} />
                <RoleSelector formData={formData} loading={loading} handleChange={handleChange} />
                <TermsCheckbox
                  formData={formData}
                  errors={errors}
                  loading={loading}
                  handleChange={handleChange}
                  handleCheckboxClick={handleCheckboxClick}
                />
                <SubmitButton loading={loading} />
                <SocialSignUp />
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default SignUp;