/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./assets/ExhibitorProfile.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ========== HELPERS ==========
function getUser() {
  try {
    const localUser = localStorage.getItem("user");
    if (localUser) {
      return JSON.parse(localUser);
    }
    const sessionUser = sessionStorage.getItem("user");
    if (sessionUser) {
      return JSON.parse(sessionUser);
    }
    return null;
  } catch (error) {
    console.error("Error parsing user:", error);
    return null;
  }
}

function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
}

// Helper to get user ID (handles both _id and id)
const getUserId = (userObj) => {
  if (!userObj) return null;
  return userObj._id || userObj.id || null;
};

function ExhibitorProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Profile state
  const [profile, setProfile] = useState({
    companyName: "",
    description: "",
    contactEmail: "",
    contactPhone: "",
    products: [],
    logo: "",
  });
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  
  // Products input (for comma-separated input)
  const [productsInput, setProductsInput] = useState("");
  
  // Active tab state
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' or 'company'

  // ========== CHECK AUTHENTICATION ==========
  useEffect(() => {
    const checkAuth = () => {
      const currentUser = getUser();
      const token = getToken();
      
      console.log("Profile - Auth check - User:", currentUser);
      
      if (!currentUser || !token) {
        console.log("Profile - No user or token, redirecting to login");
        navigate("/login");
        return false;
      }
      
      if (currentUser.role !== "exhibitor") {
        console.log("Profile - User role is not exhibitor:", currentUser.role);
        navigate("/");
        return false;
      }
      
      // Normalize user object to have _id
      const normalizedUser = {
        ...currentUser,
        _id: currentUser._id || currentUser.id
      };
      
      setUser(normalizedUser);
      setIsAuthenticated(true);
      return true;
    };
    
    checkAuth();
  }, [navigate]);

  // ========== FETCH EXISTING PROFILE ==========
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const fetchProfile = async () => {
      setLoading(true);
      setFetchError("");

      const userId = getUserId(user);
      console.log("Profile - Fetching for user ID:", userId);

      try {
        // First, try to find if user has any applications
        const response = await axios.get(`${API_BASE}/exhibitor/list`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });

        const allApps = response.data.data || response.data || [];
        const userApps = allApps.filter(app => {
          const appUserId = app.user?._id || app.user;
          return appUserId?.toString() === userId?.toString();
        });

        console.log("Profile - User applications:", userApps);

        if (userApps.length > 0) {
          // Use the most recent application as profile
          const latestApp = userApps.sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
          )[0];

          setProfile({
            companyName: latestApp.companyName || "",
            description: latestApp.description || "",
            contactEmail: latestApp.contactEmail || user.email || "",
            contactPhone: latestApp.contactPhone || "",
            products: latestApp.products || [],
            logo: latestApp.logo || "",
          });

          setProductsInput((latestApp.products || []).join(", "));
        } else {
          // No existing profile, use user data as default
          setProfile(prev => ({
            ...prev,
            contactEmail: user.email || "",
          }));
        }
      } catch (err) {
        console.error("Profile - Error fetching profile:", err);
        setFetchError("Failed to load profile. Please refresh.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated, user]);

  // ========== VALIDATION ==========
  const validateProfile = (formData) => {
    const errors = {};
    if (!formData.companyName.trim()) {
      errors.companyName = "Company name is required.";
    }
    if (!formData.contactEmail.trim()) {
      errors.contactEmail = "Contact email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.contactEmail)) {
      errors.contactEmail = "Enter a valid email.";
    }
    if (!formData.description.trim()) {
      errors.description = "Company description is required.";
    }
    return errors;
  };

  // ========== HANDLERS ==========
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: "" }));
    }
    
    // Clear success message when user makes changes
    if (saveSuccess) {
      setSaveSuccess(false);
    }
  };

  const handleProductsChange = (e) => {
    const value = e.target.value;
    setProductsInput(value);
    
    // Convert comma-separated string to array
    const productsArray = value
      .split(",")
      .map(p => p.trim())
      .filter(p => p.length > 0);
    
    setProfile(prev => ({ ...prev, products: productsArray }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const errors = validateProfile(profile);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const userId = getUserId(user);
    if (!userId) {
      setSaveError("User not authenticated. Please log in again.");
      return;
    }

    setSaving(true);
    setSaveError("");
    setSaveSuccess(false);

    try {
      // Check if user already has an application for any expo
      const response = await axios.get(`${API_BASE}/exhibitor/list`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const allApps = response.data.data || response.data || [];
      const userApps = allApps.filter(app => {
        const appUserId = app.user?._id || app.user;
        return appUserId?.toString() === userId?.toString();
      });

      const profileData = {
        user: userId,
        applicantName: user.name || user.email,
        companyName: profile.companyName.trim(),
        description: profile.description.trim(),
        contactEmail: profile.contactEmail.trim(),
        contactPhone: profile.contactPhone.trim(),
        logo: profile.logo.trim(),
        products: profile.products,
        approved: false,
      };

      if (userApps.length > 0) {
        // Update the most recent application
        const latestApp = userApps.sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        )[0];

        await axios.put(
          `${API_BASE}/exhibitor/update/${latestApp._id}`,
          profileData,
          { headers: { Authorization: `Bearer ${getToken()}` } }
        );
        
        console.log("Profile - Updated existing application:", latestApp._id);
      } else {
        // Create new profile as an application
        await axios.post(
          `${API_BASE}/exhibitor/add`,
          profileData,
          { headers: { Authorization: `Bearer ${getToken()}` } }
        );
        
        console.log("Profile - Created new profile");
      }

      setSaveSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);

    } catch (err) {
      console.error("Profile - Error saving profile:", err);
      setSaveError(
        err.response?.data?.message || "Failed to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login");
  };

  // Format date for display
  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  // Don't render until authentication is checked
  if (!isAuthenticated || !user) {
    return (
      <div className="pf-page">
        <div className="pf-state">
          <div className="pf-state-icon-wrap">
            <i className="fa fa-spinner fa-spin" />
          </div>
          <p className="pf-state-title">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pf-page">
      {/* Hero Section */}
      <div className="pf-hero">
        <div className="pf-hero-blobs">
          <div className="pf-blob-1"></div>
          <div className="pf-blob-2"></div>
        </div>
        <div className="pf-hero-inner">
          <div className="pf-crumb">
            <Link to="/exhibitor-dashboard">Dashboard</Link>
            <i className="fa fa-chevron-right" />
            <span>Profile</span>
          </div>
          <h1>My Exhibitor Profile</h1>
          <p>Manage your company information and exhibitor details</p>
        </div>
      </div>

      {/* Main Container */}
      <div className="pf-container">
        {/* Sidebar Card */}
        <aside className="pf-sidebar-card">
          <div className="pf-avatar-wrap">
            <div className="pf-avatar">
              {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "E"}
            </div>
            <div className="pf-avatar-glow"></div>
          </div>

          <h2 className="pf-name">{user?.name || user?.email || "Exhibitor"}</h2>
          
          <div className="pf-since">
            <i className="fa fa-calendar-o" />
            <span>Member since {formatDate(user?.createdAt) || "2024"}</span>
          </div>

          <div className="pf-role-pill" style={{ "--rc": "#f44949" }}>
            <i className="fa fa-user-circle" />
            Exhibitor
          </div>

          <div className="pf-divider"></div>

          <div className="pf-quick">
            <div className="pf-quick-row">
              <div className="pf-quick-icon">
                <i className="fa fa-building" />
              </div>
              <span className="pf-quick-val">
                {profile.companyName || "No company yet"}
              </span>
            </div>

            <div className="pf-quick-row">
              <div className="pf-quick-icon">
                <i className="fa fa-envelope" />
              </div>
              <span className="pf-quick-val">{user?.email}</span>
            </div>

            <div className="pf-quick-row">
              <div className="pf-quick-icon">
                <i className="fa fa-check-circle" />
              </div>
              <span className="pf-quick-val pf-quick-active">
                {profile.products?.length || 0} products
              </span>
            </div>
          </div>

          <div className="pf-divider"></div>

          <Link to="/exhibitor-dashboard" className="pf-shortcut">
            <i className="fa fa-th-large" />
            Browse Expos
            <i className="fa fa-arrow-right pf-sc-arr" />
          </Link>

          <Link to="/my-applications" className="pf-shortcut pf-shortcut-ghost">
            <i className="fa fa-file-text-o" />
            My Applications
            <i className="fa fa-arrow-right pf-sc-arr" />
          </Link>

          <button className="pf-logout-btn" onClick={handleLogout}>
            <i className="fa fa-sign-out" />
            Sign out
          </button>
        </aside>

        {/* Right Content */}
        <div className="pf-right">
          {/* Tabs */}
          <div className="pf-tabbar">
            <button
              className={`pf-tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <i className="fa fa-user" />
              Profile Settings
            </button>
            <button
              className={`pf-tab ${activeTab === 'company' ? 'active' : ''}`}
              onClick={() => setActiveTab('company')}
            >
              <i className="fa fa-building" />
              Company Profile
            </button>
          </div>

          {/* Panel */}
          <div className="pf-panel">
            {activeTab === 'profile' ? (
              /* Profile Settings Tab */
              <>
                <div className="pf-panel-head">
                  <div>
                    <h3>Profile Settings</h3>
                    <p>Update your personal information and preferences</p>
                  </div>
                </div>

                <div className="pf-info-grid">
                  <div className="pf-info-cell">
                    <span className="pf-cell-label">
                      <i className="fa fa-user-o" /> NAME
                    </span>
                    <span className="pf-cell-val">{user?.name || "—"}</span>
                  </div>
                  <div className="pf-info-cell">
                    <span className="pf-cell-label">
                      <i className="fa fa-envelope-o" /> EMAIL
                    </span>
                    <span className="pf-cell-val">{user?.email}</span>
                  </div>
                  <div className="pf-info-cell">
                    <span className="pf-cell-label">
                      <i className="fa fa-tag" /> ROLE
                    </span>
                    <span className="pf-cell-val">
                      <span className="pf-role-chip" style={{ "--rc": "#f44949" }}>
                        <i className="fa fa-user-circle" />
                        Exhibitor
                      </span>
                    </span>
                  </div>
                  <div className="pf-info-cell">
                    <span className="pf-cell-label">
                      <i className="fa fa-shield" /> STATUS
                    </span>
                    <span className="pf-cell-val">
                      <span className="pf-active-tag">
                        <i className="fa fa-check-circle" />
                        Active
                      </span>
                    </span>
                  </div>
                </div>

                <div className="pf-promo-box pf-promo-exhibitor">
                  <div className="pf-promo-icon">
                    <i className="fa fa-bullhorn" />
                  </div>
                  <div className="pf-promo-text">
                    <strong>Ready to showcase your business?</strong>
                    <p>
                      Complete your company profile to start applying for expos 
                      and attract more visitors to your booth.
                    </p>
                    <button
                      className="pf-promo-cta"
                      onClick={() => setActiveTab('company')}
                    >
                      Go to Company Profile
                      <i className="fa fa-arrow-right" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Company Profile Tab */
              <>
                <div className="pf-panel-head">
                  <div>
                    <h3>Company Profile</h3>
                    <p>Manage your exhibitor information and details</p>
                  </div>
                </div>

                {loading ? (
                  <div className="pf-state">
                    <div className="pf-state-icon-wrap">
                      <i className="fa fa-spinner fa-spin" />
                    </div>
                    <p className="pf-state-title">Loading your profile...</p>
                  </div>
                ) : fetchError ? (
                  <div className="pf-state pf-state-err">
                    <div className="pf-state-icon-wrap">
                      <i className="fa fa-exclamation-triangle" />
                    </div>
                    <p className="pf-state-title">Something went wrong</p>
                    <p className="pf-state-sub">{fetchError}</p>
                    <button
                      className="pf-text-btn"
                      onClick={() => window.location.reload()}
                    >
                      Try again
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    {/* Success/Error Messages */}
                    {saveSuccess && (
                      <div className="pf-promo-box" style={{ marginBottom: '20px', background: 'rgba(34,197,94,.08)', borderColor: 'rgba(34,197,94,.25)' }}>
                        <div className="pf-promo-icon" style={{ background: '#22c55e' }}>
                          <i className="fa fa-check" />
                        </div>
                        <div className="pf-promo-text">
                          <strong>Profile saved successfully!</strong>
                          <p>Your changes have been updated.</p>
                        </div>
                      </div>
                    )}

                    {saveError && (
                      <div className="pf-promo-box" style={{ marginBottom: '20px', background: 'rgba(244,73,73,.08)', borderColor: 'rgba(244,73,73,.25)' }}>
                        <div className="pf-promo-icon" style={{ background: '#f44949' }}>
                          <i className="fa fa-exclamation" />
                        </div>
                        <div className="pf-promo-text">
                          <strong>Error saving profile</strong>
                          <p>{saveError}</p>
                        </div>
                      </div>
                    )}

                    {/* Form Grid */}
                    <div className="pf-form-grid">
                      {/* Company Name */}
                      <div className={`pf-fg pf-span2 ${fieldErrors.companyName ? 'err' : ''}`}>
                        <label>
                          COMPANY NAME <span className="pf-req">*</span>
                        </label>
                        <div className="pf-inp">
                          <i className="fa fa-building" />
                          <input
                            type="text"
                            name="companyName"
                            value={profile.companyName}
                            onChange={handleInputChange}
                            placeholder="Acme Corporation"
                            disabled={saving}
                          />
                        </div>
                        {fieldErrors.companyName && (
                          <span className="pf-ferr">
                            <i className="fa fa-exclamation-circle" />
                            {fieldErrors.companyName}
                          </span>
                        )}
                      </div>

                      {/* Contact Email */}
                      <div className={`pf-fg ${fieldErrors.contactEmail ? 'err' : ''}`}>
                        <label>
                          CONTACT EMAIL <span className="pf-req">*</span>
                        </label>
                        <div className="pf-inp">
                          <i className="fa fa-envelope" />
                          <input
                            type="email"
                            name="contactEmail"
                            value={profile.contactEmail}
                            onChange={handleInputChange}
                            placeholder="contact@company.com"
                            disabled={saving}
                          />
                        </div>
                        {fieldErrors.contactEmail && (
                          <span className="pf-ferr">
                            <i className="fa fa-exclamation-circle" />
                            {fieldErrors.contactEmail}
                          </span>
                        )}
                      </div>

                      {/* Contact Phone */}
                      <div className="pf-fg">
                        <label>
                          CONTACT PHONE <span className="pf-opt">optional</span>
                        </label>
                        <div className="pf-inp">
                          <i className="fa fa-phone" />
                          <input
                            type="tel"
                            name="contactPhone"
                            value={profile.contactPhone}
                            onChange={handleInputChange}
                            placeholder="+1 (555) 000-0000"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Logo URL */}
                      <div className="pf-fg pf-span2">
                        <label>
                          LOGO URL <span className="pf-opt">optional</span>
                        </label>
                        <div className="pf-inp">
                          <i className="fa fa-image" />
                          <input
                            type="url"
                            name="logo"
                            value={profile.logo}
                            onChange={handleInputChange}
                            placeholder="https://yourcompany.com/logo.png"
                            disabled={saving}
                          />
                        </div>
                        {profile.logo && (
                          <div style={{ marginTop: '10px' }}>
                            <img
                              src={profile.logo}
                              alt="Logo preview"
                              style={{ maxWidth: '100px', maxHeight: '50px', objectFit: 'contain' }}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {/* Products */}
                      <div className="pf-fg pf-span2">
                        <label>
                          PRODUCTS / SERVICES <span className="pf-opt">comma-separated</span>
                        </label>
                        <div className="pf-inp">
                          <i className="fa fa-tag" />
                          <input
                            type="text"
                            name="products"
                            value={productsInput}
                            onChange={handleProductsChange}
                            placeholder="Product A, Service B, Solution C"
                            disabled={saving}
                          />
                        </div>
                        {profile.products.length > 0 && (
                          <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {profile.products.map((product, index) => (
                              <span key={index} className="pf-tag">{product}</span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      <div className={`pf-fg pf-span2 ${fieldErrors.description ? 'err' : ''}`}>
                        <label>
                          COMPANY DESCRIPTION <span className="pf-req">*</span>
                        </label>
                        <div className="pf-inp">
                          <i className="fa fa-align-left" />
                          <textarea
                            name="description"
                            value={profile.description}
                            onChange={handleInputChange}
                            placeholder="Tell attendees about your company, what you offer, and why they should visit your booth..."
                            rows={5}
                            disabled={saving}
                            style={{ padding: '12px 16px 12px 40px', height: 'auto', minHeight: '120px', resize: 'vertical' }}
                          />
                        </div>
                        {fieldErrors.description && (
                          <span className="pf-ferr">
                            <i className="fa fa-exclamation-circle" />
                            {fieldErrors.description}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Tips */}
                    <div className="pf-tips">
                      <i className="fa fa-lightbulb-o" />
                      <ul>
                        <li>A complete profile increases your chances of getting approved</li>
                        <li>Add clear product descriptions to attract more visitors</li>
                        <li>Your logo will appear on your exhibitor badge and booth</li>
                      </ul>
                    </div>

                    {/* Form Actions */}
                    <div className="pf-form-actions">
                      <button
                        type="button"
                        className="pf-ghost-btn"
                        onClick={() => navigate("/exhibitor-dashboard")}
                        disabled={saving}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="pf-save-btn"
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <i className="fa fa-spinner fa-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <i className="fa fa-save" />
                            Save Profile
                          </>
                        )}
                      </button>
                    </div>

                    {/* Note */}
                    <div className="pf-co-note">
                      <i className="fa fa-info-circle" />
                      <span>
                        Your profile will be reviewed by admins when you apply for expos.
                        {!profile.companyName && " Complete your profile to start applying!"}
                      </span>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExhibitorProfile;