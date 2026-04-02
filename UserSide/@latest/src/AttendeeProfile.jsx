/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./assets/AttendeeProfile.css";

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

function AttendeeProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Profile state
  const [profile, setProfile] = useState({
    fullName: "",
    displayName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    occupation: "",
    company: "",
    bio: "",
    interests: [],
    profileImage: "",
    address: {
      street: "",
      city: "",
      state: "",
      country: "",
      zipCode: ""
    },
    socialLinks: {
      linkedin: "",
      twitter: "",
      website: ""
    },
    notificationPreferences: {
      emailUpdates: true,
      eventReminders: true,
      marketingEmails: false
    }
  });
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  
  // Interests input (for comma-separated input)
  const [interestsInput, setInterestsInput] = useState("");
  
  // Active tab state
  const [activeTab, setActiveTab] = useState("personal"); // 'personal', 'professional', 'notifications'
  
  // Stats for dashboard
  const [stats, setStats] = useState({
    totalRegistrations: 0,
    upcomingEvents: 0,
    pastEvents: 0,
    feedbackGiven: 0
  });

  // ========== CHECK AUTHENTICATION ==========
  useEffect(() => {
    const checkAuth = () => {
      const currentUser = getUser();
      const token = getToken();
      
      console.log("Attendee Profile - Auth check - User:", currentUser);
      
      if (!currentUser || !token) {
        console.log("Attendee Profile - No user or token, redirecting to login");
        navigate("/login");
        return false;
      }
      
      if (currentUser.role !== "attendee") {
        console.log("Attendee Profile - User role is not attendee:", currentUser.role);
        navigate("/");
        return false;
      }
      
      // Normalize user object to have _id
      const normalizedUser = {
        ...currentUser,
        _id: currentUser._id || currentUser.id
      };
      
      setUser(normalizedUser);
      
      // Pre-fill profile with user data
      setProfile(prev => ({
        ...prev,
        fullName: currentUser.name || "",
        email: currentUser.email || "",
        displayName: currentUser.name || "",
        profileImage: currentUser.profileImage || ""
      }));
      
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
      console.log("Attendee Profile - Fetching for user ID:", userId);

      try {
        // Fetch user details from user API if available
        const userResponse = await axios.get(`${API_BASE}/user/${userId}`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        
        if (userResponse.data && userResponse.data.data) {
          const userData = userResponse.data.data;
          
          // Check if user has an attendee profile
          if (userData.attendeeProfile) {
            setProfile(prev => ({
              ...prev,
              ...userData.attendeeProfile,
              fullName: userData.name || prev.fullName,
              email: userData.email || prev.email
            }));
            
            setInterestsInput((userData.attendeeProfile.interests || []).join(", "));
          }
        }

        // Fetch user registrations for stats
        const registrationsResponse = await axios.get(
          `${API_BASE}/registration/user/${userId}`,
          { headers: { Authorization: `Bearer ${getToken()}` } }
        );
        
        const registrations = registrationsResponse.data.data || [];
        const now = new Date();
        
        const upcoming = registrations.filter(reg => {
          const expoDate = reg.expo?.startDate ? new Date(reg.expo.startDate) : null;
          return expoDate && expoDate > now;
        });
        
        const past = registrations.filter(reg => {
          const expoDate = reg.expo?.endDate ? new Date(reg.expo.endDate) : null;
          return expoDate && expoDate < now;
        });
        
        setStats({
          totalRegistrations: registrations.length,
          upcomingEvents: upcoming.length,
          pastEvents: past.length,
          feedbackGiven: registrations.filter(reg => reg.feedbackGiven).length || 0
        });

      } catch (err) {
        console.error("Attendee Profile - Error fetching profile:", err);
        // Don't show error for 404, just use default profile
        if (err.response?.status !== 404) {
          setFetchError("Failed to load profile. Please refresh.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated, user]);

  // ========== VALIDATION ==========
  const validateProfile = (formData) => {
    const errors = {};
    if (!formData.fullName.trim()) {
      errors.fullName = "Full name is required.";
    }
    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Enter a valid email.";
    }
    if (formData.phone && !/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,4}[-\s.]?[0-9]{1,4}$/.test(formData.phone)) {
      errors.phone = "Enter a valid phone number.";
    }
    return errors;
  };

  // ========== HANDLERS ==========
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested objects (address, socialLinks)
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setProfile(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setProfile(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: "" }));
    }
    
    // Clear success message when user makes changes
    if (saveSuccess) {
      setSaveSuccess(false);
    }
  };

  const handleInterestsChange = (e) => {
    const value = e.target.value;
    setInterestsInput(value);
    
    // Convert comma-separated string to array
    const interestsArray = value
      .split(",")
      .map(i => i.trim())
      .filter(i => i.length > 0);
    
    setProfile(prev => ({ ...prev, interests: interestsArray }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setProfile(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: checked
        }
      }));
    } else {
      setProfile(prev => ({ ...prev, [name]: checked }));
    }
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
      // Prepare profile data
      const profileData = {
        userId: userId,
        fullName: profile.fullName.trim(),
        displayName: profile.displayName.trim() || profile.fullName.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender,
        occupation: profile.occupation.trim(),
        company: profile.company.trim(),
        bio: profile.bio.trim(),
        interests: profile.interests,
        profileImage: profile.profileImage.trim(),
        address: profile.address,
        socialLinks: profile.socialLinks,
        notificationPreferences: profile.notificationPreferences
      };

      // Send to backend (you'll need to create this endpoint)
      const response = await axios.put(
        `${API_BASE}/user/attendee-profile/${userId}`,
        profileData,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      
      console.log("Attendee Profile - Saved successfully:", response.data);
      setSaveSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);

    } catch (err) {
      console.error("Attendee Profile - Error saving profile:", err);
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
      <div className="ap-page">
        <div className="ap-state">
          <div className="ap-state-icon-wrap">
            <i className="fa fa-spinner fa-spin" />
          </div>
          <p className="ap-state-title">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ap-page">
      {/* Hero Section */}
      <div className="ap-hero">
        <div className="ap-hero-blobs">
          <div className="ap-blob-1"></div>
          <div className="ap-blob-2"></div>
        </div>
        <div className="ap-hero-inner">
          <div className="ap-crumb">
            <Link to="/">Home</Link>
            <i className="fa fa-chevron-right" />
            <span>Profile</span>
          </div>
          <h1>My Attendee Profile</h1>
          <p>Manage your personal information and event preferences</p>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="ap-stats-strip">
        <div className="ap-stat-card">
          <div className="ap-stat-icon" style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
            <i className="fa fa-ticket" />
          </div>
          <div>
            <span className="ap-stat-val">{stats.totalRegistrations}</span>
            <span className="ap-stat-label">Total Registrations</span>
          </div>
        </div>
        
        <div className="ap-stat-card">
          <div className="ap-stat-icon" style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>
            <i className="fa fa-calendar-check-o" />
          </div>
          <div>
            <span className="ap-stat-val">{stats.upcomingEvents}</span>
            <span className="ap-stat-label">Upcoming Events</span>
          </div>
        </div>
        
        <div className="ap-stat-card">
          <div className="ap-stat-icon" style={{ background: 'rgba(249,72,139,0.1)', color: '#f9488b' }}>
            <i className="fa fa-history" />
          </div>
          <div>
            <span className="ap-stat-val">{stats.pastEvents}</span>
            <span className="ap-stat-label">Past Events</span>
          </div>
        </div>
        
        <div className="ap-stat-card">
          <div className="ap-stat-icon" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>
            <i className="fa fa-comment" />
          </div>
          <div>
            <span className="ap-stat-val">{stats.feedbackGiven}</span>
            <span className="ap-stat-label">Feedback Given</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="ap-container">
        {/* Sidebar Card */}
        <aside className="ap-sidebar-card">
          <div className="ap-avatar-wrap">
            {profile.profileImage ? (
              <img src={profile.profileImage} alt={profile.fullName} className="ap-avatar-img" />
            ) : (
              <div className="ap-avatar">
                {profile.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "A"}
              </div>
            )}
            <div className="ap-avatar-glow"></div>
          </div>

          <h2 className="ap-name">{profile.fullName || user?.name || user?.email || "Attendee"}</h2>
          
          {profile.displayName && profile.displayName !== profile.fullName && (
            <p className="ap-nickname">@{profile.displayName}</p>
          )}

          <div className="ap-since">
            <i className="fa fa-calendar-o" />
            <span>Member since {formatDate(user?.createdAt) || "2024"}</span>
          </div>

          <div className="ap-role-pill" style={{ "--rc": "#3b82f6" }}>
            <i className="fa fa-user-circle" />
            Attendee
          </div>

          <div className="ap-divider"></div>

          <div className="ap-quick">
            {profile.occupation && (
              <div className="ap-quick-row">
                <div className="ap-quick-icon">
                  <i className="fa fa-briefcase" />
                </div>
                <span className="ap-quick-val">{profile.occupation}</span>
              </div>
            )}

            {profile.company && (
              <div className="ap-quick-row">
                <div className="ap-quick-icon">
                  <i className="fa fa-building" />
                </div>
                <span className="ap-quick-val">{profile.company}</span>
              </div>
            )}

            <div className="ap-quick-row">
              <div className="ap-quick-icon">
                <i className="fa fa-envelope" />
              </div>
              <span className="ap-quick-val">{user?.email}</span>
            </div>

            {profile.phone && (
              <div className="ap-quick-row">
                <div className="ap-quick-icon">
                  <i className="fa fa-phone" />
                </div>
                <span className="ap-quick-val">{profile.phone}</span>
              </div>
            )}

            {profile.interests && profile.interests.length > 0 && (
              <div className="ap-quick-row">
                <div className="ap-quick-icon">
                  <i className="fa fa-heart" />
                </div>
                <span className="ap-quick-val">{profile.interests.slice(0, 3).join(", ")}</span>
              </div>
            )}
          </div>

          {profile.bio && (
            <>
              <div className="ap-divider"></div>
              <p className="ap-bio">{profile.bio}</p>
            </>
          )}

          <div className="ap-divider"></div>

          <Link to="/expos" className="ap-shortcut">
            <i className="fa fa-calendar" />
            Browse Events
            <i className="fa fa-arrow-right ap-sc-arr" />
          </Link>

          <Link to="/my-registrations" className="ap-shortcut ap-shortcut-ghost">
            <i className="fa fa-ticket" />
            My Registrations
            <i className="fa fa-arrow-right ap-sc-arr" />
          </Link>

          <button className="ap-logout-btn" onClick={handleLogout}>
            <i className="fa fa-sign-out" />
            Sign out
          </button>
        </aside>

        {/* Right Content */}
        <div className="ap-right">
          {/* Tabs */}
          <div className="ap-tabbar">
            <button
              className={`ap-tab ${activeTab === 'personal' ? 'active' : ''}`}
              onClick={() => setActiveTab('personal')}
            >
              <i className="fa fa-user" />
              Personal Info
            </button>
            <button
              className={`ap-tab ${activeTab === 'professional' ? 'active' : ''}`}
              onClick={() => setActiveTab('professional')}
            >
              <i className="fa fa-briefcase" />
              Professional
            </button>
            <button
              className={`ap-tab ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <i className="fa fa-bell" />
              Notifications
            </button>
          </div>

          {/* Panel */}
          <div className="ap-panel">
            {loading ? (
              <div className="ap-state">
                <div className="ap-state-icon-wrap">
                  <i className="fa fa-spinner fa-spin" />
                </div>
                <p className="ap-state-title">Loading your profile...</p>
              </div>
            ) : fetchError ? (
              <div className="ap-state ap-state-err">
                <div className="ap-state-icon-wrap">
                  <i className="fa fa-exclamation-triangle" />
                </div>
                <p className="ap-state-title">Something went wrong</p>
                <p className="ap-state-sub">{fetchError}</p>
                <button
                  className="ap-text-btn"
                  onClick={() => window.location.reload()}
                >
                  Try again
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Success/Error Messages */}
                {saveSuccess && (
                  <div className="ap-success-banner">
                    <div className="ap-success-icon">
                      <i className="fa fa-check" />
                    </div>
                    <div className="ap-success-text">
                      <strong>Profile saved successfully!</strong>
                      <p>Your changes have been updated.</p>
                    </div>
                  </div>
                )}

                {saveError && (
                  <div className="ap-error-banner">
                    <div className="ap-error-icon">
                      <i className="fa fa-exclamation" />
                    </div>
                    <div className="ap-error-text">
                      <strong>Error saving profile</strong>
                      <p>{saveError}</p>
                    </div>
                  </div>
                )}

                {/* Personal Info Tab */}
                {activeTab === 'personal' && (
                  <div className="ap-tab-content">
                    <h3 className="ap-section-title">Personal Information</h3>
                    
                    <div className="ap-form-grid">
                      {/* Full Name */}
                      <div className={`ap-fg ap-span2 ${fieldErrors.fullName ? 'err' : ''}`}>
                        <label>
                          FULL NAME <span className="ap-req">*</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-user" />
                          <input
                            type="text"
                            name="fullName"
                            value={profile.fullName}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                            disabled={saving}
                          />
                        </div>
                        {fieldErrors.fullName && (
                          <span className="ap-ferr">
                            <i className="fa fa-exclamation-circle" />
                            {fieldErrors.fullName}
                          </span>
                        )}
                      </div>

                      {/* Display Name */}
                      <div className="ap-fg ap-span2">
                        <label>
                          DISPLAY NAME <span className="ap-opt">optional</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-tag" />
                          <input
                            type="text"
                            name="displayName"
                            value={profile.displayName}
                            onChange={handleInputChange}
                            placeholder="How you want to be seen"
                            disabled={saving}
                          />
                        </div>
                        <small className="ap-hint">This will appear on your badge</small>
                      </div>

                      {/* Email */}
                      <div className={`ap-fg ${fieldErrors.email ? 'err' : ''}`}>
                        <label>
                          EMAIL <span className="ap-req">*</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-envelope" />
                          <input
                            type="email"
                            name="email"
                            value={profile.email}
                            onChange={handleInputChange}
                            placeholder="john@example.com"
                            disabled={saving}
                          />
                        </div>
                        {fieldErrors.email && (
                          <span className="ap-ferr">
                            <i className="fa fa-exclamation-circle" />
                            {fieldErrors.email}
                          </span>
                        )}
                      </div>

                      {/* Phone */}
                      <div className={`ap-fg ${fieldErrors.phone ? 'err' : ''}`}>
                        <label>
                          PHONE <span className="ap-opt">optional</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-phone" />
                          <input
                            type="tel"
                            name="phone"
                            value={profile.phone}
                            onChange={handleInputChange}
                            placeholder="+1 (555) 000-0000"
                            disabled={saving}
                          />
                        </div>
                        {fieldErrors.phone && (
                          <span className="ap-ferr">
                            <i className="fa fa-exclamation-circle" />
                            {fieldErrors.phone}
                          </span>
                        )}
                      </div>

                      {/* Date of Birth */}
                      <div className="ap-fg">
                        <label>
                          DATE OF BIRTH <span className="ap-opt">optional</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-calendar" />
                          <input
                            type="date"
                            name="dateOfBirth"
                            value={profile.dateOfBirth}
                            onChange={handleInputChange}
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Gender */}
                      <div className="ap-fg">
                        <label>
                          GENDER <span className="ap-opt">optional</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-venus-mars" />
                          <select
                            name="gender"
                            value={profile.gender}
                            onChange={handleInputChange}
                            disabled={saving}
                          >
                            <option value="">Prefer not to say</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>

                      {/* Profile Image URL */}
                      <div className="ap-fg ap-span2">
                        <label>
                          PROFILE IMAGE URL <span className="ap-opt">optional</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-image" />
                          <input
                            type="url"
                            name="profileImage"
                            value={profile.profileImage}
                            onChange={handleInputChange}
                            placeholder="https://example.com/photo.jpg"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Bio */}
                      <div className="ap-fg ap-span2">
                        <label>
                          BIO <span className="ap-opt">optional</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-align-left" />
                          <textarea
                            name="bio"
                            value={profile.bio}
                            onChange={handleInputChange}
                            placeholder="Tell us a little about yourself..."
                            rows={4}
                            disabled={saving}
                            style={{ padding: '12px 16px 12px 40px', height: 'auto', minHeight: '100px', resize: 'vertical' }}
                          />
                        </div>
                      </div>

                      {/* Interests */}
                      <div className="ap-fg ap-span2">
                        <label>
                          INTERESTS <span className="ap-opt">comma-separated</span>
                        </label>
                        <div className="ap-inp">
                          <i className="fa fa-heart" />
                          <input
                            type="text"
                            value={interestsInput}
                            onChange={handleInterestsChange}
                            placeholder="Technology, Design, Marketing, Innovation"
                            disabled={saving}
                          />
                        </div>
                        {profile.interests.length > 0 && (
                          <div className="ap-tags">
                            {profile.interests.map((interest, index) => (
                              <span key={index} className="ap-tag">{interest}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <h3 className="ap-section-title" style={{ marginTop: '30px' }}>Address</h3>
                    
                    <div className="ap-form-grid">
                      {/* Street */}
                      <div className="ap-fg ap-span2">
                        <label>STREET ADDRESS</label>
                        <div className="ap-inp">
                          <i className="fa fa-map-marker" />
                          <input
                            type="text"
                            name="address.street"
                            value={profile.address.street}
                            onChange={handleInputChange}
                            placeholder="123 Main St"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* City */}
                      <div className="ap-fg">
                        <label>CITY</label>
                        <div className="ap-inp">
                          <i className="fa fa-building" />
                          <input
                            type="text"
                            name="address.city"
                            value={profile.address.city}
                            onChange={handleInputChange}
                            placeholder="New York"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* State */}
                      <div className="ap-fg">
                        <label>STATE</label>
                        <div className="ap-inp">
                          <i className="fa fa-flag" />
                          <input
                            type="text"
                            name="address.state"
                            value={profile.address.state}
                            onChange={handleInputChange}
                            placeholder="NY"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Country */}
                      <div className="ap-fg">
                        <label>COUNTRY</label>
                        <div className="ap-inp">
                          <i className="fa fa-globe" />
                          <input
                            type="text"
                            name="address.country"
                            value={profile.address.country}
                            onChange={handleInputChange}
                            placeholder="USA"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Zip Code */}
                      <div className="ap-fg">
                        <label>ZIP CODE</label>
                        <div className="ap-inp">
                          <i className="fa fa-mail-forward" />
                          <input
                            type="text"
                            name="address.zipCode"
                            value={profile.address.zipCode}
                            onChange={handleInputChange}
                            placeholder="10001"
                            disabled={saving}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Professional Tab */}
                {activeTab === 'professional' && (
                  <div className="ap-tab-content">
                    <h3 className="ap-section-title">Professional Information</h3>
                    
                    <div className="ap-form-grid">
                      {/* Occupation */}
                      <div className="ap-fg ap-span2">
                        <label>OCCUPATION</label>
                        <div className="ap-inp">
                          <i className="fa fa-briefcase" />
                          <input
                            type="text"
                            name="occupation"
                            value={profile.occupation}
                            onChange={handleInputChange}
                            placeholder="Software Engineer"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Company */}
                      <div className="ap-fg ap-span2">
                        <label>COMPANY / ORGANIZATION</label>
                        <div className="ap-inp">
                          <i className="fa fa-building" />
                          <input
                            type="text"
                            name="company"
                            value={profile.company}
                            onChange={handleInputChange}
                            placeholder="Acme Inc."
                            disabled={saving}
                          />
                        </div>
                      </div>

                      <h3 className="ap-section-title" style={{ marginTop: '20px' }}>Social Links</h3>

                      {/* LinkedIn */}
                      <div className="ap-fg ap-span2">
                        <label>LINKEDIN</label>
                        <div className="ap-inp">
                          <i className="fa fa-linkedin" />
                          <input
                            type="url"
                            name="socialLinks.linkedin"
                            value={profile.socialLinks.linkedin}
                            onChange={handleInputChange}
                            placeholder="https://linkedin.com/in/username"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Twitter */}
                      <div className="ap-fg ap-span2">
                        <label>TWITTER</label>
                        <div className="ap-inp">
                          <i className="fa fa-twitter" />
                          <input
                            type="url"
                            name="socialLinks.twitter"
                            value={profile.socialLinks.twitter}
                            onChange={handleInputChange}
                            placeholder="https://twitter.com/username"
                            disabled={saving}
                          />
                        </div>
                      </div>

                      {/* Website */}
                      <div className="ap-fg ap-span2">
                        <label>WEBSITE</label>
                        <div className="ap-inp">
                          <i className="fa fa-globe" />
                          <input
                            type="url"
                            name="socialLinks.website"
                            value={profile.socialLinks.website}
                            onChange={handleInputChange}
                            placeholder="https://yourwebsite.com"
                            disabled={saving}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Notifications Tab */}
                {activeTab === 'notifications' && (
                  <div className="ap-tab-content">
                    <h3 className="ap-section-title">Notification Preferences</h3>
                    
                    <div className="ap-preferences">
                      <label className="ap-checkbox">
                        <input
                          type="checkbox"
                          name="notificationPreferences.emailUpdates"
                          checked={profile.notificationPreferences.emailUpdates}
                          onChange={handleCheckboxChange}
                          disabled={saving}
                        />
                        <span className="ap-checkbox-custom"></span>
                        <div className="ap-checkbox-text">
                          <strong>Email Updates</strong>
                          <p>Receive updates about new expos and events</p>
                        </div>
                      </label>

                      <label className="ap-checkbox">
                        <input
                          type="checkbox"
                          name="notificationPreferences.eventReminders"
                          checked={profile.notificationPreferences.eventReminders}
                          onChange={handleCheckboxChange}
                          disabled={saving}
                        />
                        <span className="ap-checkbox-custom"></span>
                        <div className="ap-checkbox-text">
                          <strong>Event Reminders</strong>
                          <p>Get reminders before events you're registered for</p>
                        </div>
                      </label>

                      <label className="ap-checkbox">
                        <input
                          type="checkbox"
                          name="notificationPreferences.marketingEmails"
                          checked={profile.notificationPreferences.marketingEmails}
                          onChange={handleCheckboxChange}
                          disabled={saving}
                        />
                        <span className="ap-checkbox-custom"></span>
                        <div className="ap-checkbox-text">
                          <strong>Marketing Emails</strong>
                          <p>Receive promotional offers and announcements</p>
                        </div>
                      </label>
                    </div>

                    <div className="ap-note">
                      <i className="fa fa-shield" />
                      <span>We respect your privacy and will never share your information.</span>
                    </div>
                  </div>
                )}

                {/* Form Actions */}
                <div className="ap-form-actions">
                  <button
                    type="button"
                    className="ap-ghost-btn"
                    onClick={() => navigate("/expos")}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="ap-save-btn"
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
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AttendeeProfile;