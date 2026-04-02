/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./assets/Exhibitordashboard.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ========== HELPERS (defined outside component to avoid re-creation) ==========
function getUser() {
  try {
    // Try to get from localStorage first
    const localUser = localStorage.getItem("user");
    if (localUser) {
      const parsed = JSON.parse(localUser);
      console.log("User from localStorage:", parsed);
      return parsed;
    }
    
    // Then try sessionStorage
    const sessionUser = sessionStorage.getItem("user");
    if (sessionUser) {
      const parsed = JSON.parse(sessionUser);
      console.log("User from sessionStorage:", parsed);
      return parsed;
    }
    
    console.log("No user found in storage");
    return null;
  } catch (error) {
    console.error("Error parsing user:", error);
    return null;
  }
}

function getToken() {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token") || "";
  console.log("Token found:", token ? "Yes" : "No");
  return token;
}

function formatDate(d) {
  return d
    ? new Date(d).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
}

function formatDateTime(d) {
  return d
    ? new Date(d).toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
}

// ========== MAIN COMPONENT ==========
function ExhibitorDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Expos state
  const [allExpos, setAllExpos] = useState([]);
  const [filteredExpos, setFilteredExpos] = useState([]);
  const [loadingExpos, setLoadingExpos] = useState(true);
  const [expoError, setExpoError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // My applications state
  const [myApps, setMyApps] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [appsError, setAppsError] = useState("");

  // NEW: Attendee tracking state
  const [attendeeData, setAttendeeData] = useState({});
  const [loadingAttendees, setLoadingAttendees] = useState({});
  const [selectedExpoForAttendees, setSelectedExpoForAttendees] = useState(null);
  const [showAttendeeModal, setShowAttendeeModal] = useState(false);

  // Floor plan lightbox
  const [floorPlanExpo, setFloorPlanExpo] = useState(null);

  // Apply modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Profile form state
  const [profile, setProfile] = useState({
    companyName: "",
    description: "",
    contactEmail: "",
    contactPhone: "",
    products: "",
    logo: "",
  });

  // Helper function to get user ID (handles both _id and id)
  const getUserId = (userObj) => {
    if (!userObj) return null;
    return userObj._id || userObj.id || null;
  };

  // ========== CHECK AUTHENTICATION ==========
  useEffect(() => {
    const checkAuth = () => {
      const currentUser = getUser();
      const token = getToken();
      
      console.log("Auth check - User:", currentUser);
      console.log("Auth check - Token:", token);
      console.log("User ID from helper:", getUserId(currentUser));
      
      if (!currentUser || !token) {
        console.log("No user or token, redirecting to login");
        navigate("/login");
        return false;
      }
      
      if (currentUser.role !== "exhibitor") {
        console.log("User role is not exhibitor:", currentUser.role);
        navigate("/");
        return false;
      }
      
      // Normalize user object to have _id
      const normalizedUser = {
        ...currentUser,
        _id: currentUser._id || currentUser.id // Ensure _id exists
      };
      
      setUser(normalizedUser);
      setProfile(prev => ({
        ...prev,
        contactEmail: normalizedUser.email || ""
      }));
      setIsAuthenticated(true);
      return true;
    };
    
    checkAuth();
  }, [navigate]);

  // ========== VALIDATION ==========
  function validateProfile(formData) {
    const errors = {};
    if (!formData.companyName.trim())
      errors.companyName = "Company name is required.";
    if (!formData.contactEmail.trim())
      errors.contactEmail = "Contact email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.contactEmail))
      errors.contactEmail = "Enter a valid email.";
    if (!formData.description.trim())
      errors.description = "A short description is required.";
    return errors;
  }

  // ========== STATUS LOOKUP ==========
  // Returns the full application object (or null) for a given expoId
  function getAppForExpo(expoId) {
    if (!expoId || !myApps.length) return null;
    
    return myApps.find((app) => {
      // Handle different possible expo field structures
      const appExpoId = app.expo?._id || app.expo;
      return appExpoId?.toString() === expoId?.toString();
    }) || null;
  }

  // Returns "approved" | "rejected" | "pending" | null
  function getAppStatus(expoId) {
    const app = getAppForExpo(expoId);
    if (!app) return null;
    
    if (app.approved === true) return "approved";
    if (app.approved === false) return "rejected";
    return "pending";
  }

  // ========== NEW: Fetch attendees for approved expos ==========
  const fetchAttendeesForExpo = async (expoId, expoTitle) => {
    if (!expoId) return;
    
    setLoadingAttendees(prev => ({ ...prev, [expoId]: true }));
    
    try {
      const response = await axios.get(`${API_BASE}/registration/expo/${expoId}/attendees`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      if (response.data.success) {
        setAttendeeData(prev => ({
          ...prev,
          [expoId]: response.data.data
        }));
      }
    } catch (error) {
      console.error(`Error fetching attendees for expo ${expoId}:`, error);
      // Set empty data on error
      setAttendeeData(prev => ({
        ...prev,
        [expoId]: { total: 0, attendees: [] }
      }));
    } finally {
      setLoadingAttendees(prev => ({ ...prev, [expoId]: false }));
    }
  };

  // ========== NEW: Open attendee modal ==========
  const openAttendeeModal = (expo) => {
    setSelectedExpoForAttendees(expo);
    setShowAttendeeModal(true);
    
    // Fetch attendees if not already fetched
    if (!attendeeData[expo._id]) {
      fetchAttendeesForExpo(expo._id, expo.title);
    }
  };

  // ========== DATA FETCHING ==========
  const fetchExpos = useCallback(() => {
    setLoadingExpos(true);
    setExpoError("");

    axios
      .get(`${API_BASE}/expo/list`)
      .then((res) => {
        const data = res.data.data || res.data || [];
        const expoList = Array.isArray(data) ? data : [];
        console.log("Fetched expos:", expoList.length);
        setAllExpos(expoList);
        setFilteredExpos(expoList);
      })
      .catch((err) => {
        console.error("Error fetching expos:", err);
        setExpoError("Failed to load expos. Please try refreshing.");
      })
      .finally(() => setLoadingExpos(false));
  }, []);

  const fetchMyApps = useCallback(() => {
    const userId = getUserId(user);
    
    if (!userId) {
      console.log("Cannot fetch apps: No user ID", user);
      setLoadingApps(false);
      return;
    }
    
    setLoadingApps(true);
    setAppsError("");

    console.log("Fetching applications for user ID:", userId);
    console.log("Using token:", getToken() ? "Yes" : "No");

    axios
      .get(`${API_BASE}/exhibitor/list`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      })
      .then((res) => {
        const all = res.data.data || res.data || [];
        const allList = Array.isArray(all) ? all : [];
        
        console.log("All applications from API:", allList);
        console.log("Current user object:", user);

        // More robust filtering to match user's applications
        const mine = allList.filter((application) => {
          // Handle different possible user field structures
          const appUser = application.user;
          
          if (!appUser) {
            return false;
          }
          
          // Get the user ID from the application
          let appUserId = null;
          
          if (typeof appUser === 'object') {
            appUserId = appUser._id || appUser.id;
          } else if (typeof appUser === 'string') {
            appUserId = appUser;
          }
          
          if (!appUserId) return false;
          
          // Compare as strings
          const matches = appUserId.toString() === userId.toString();
          
          if (matches) {
            console.log("Found matching application:", {
              appId: application._id,
              companyName: application.companyName,
              approved: application.approved
            });
          }
          
          return matches;
        });
        
        console.log(`Filtered ${mine.length} applications for user ${userId}:`, mine);
        setMyApps(mine);
        
        if (mine.length === 0) {
          console.log("No applications found for this user");
        }
      })
      .catch((err) => {
        console.error("Error fetching applications:", err);
        setAppsError("Failed to load your applications.");
        setMyApps([]);
      })
      .finally(() => setLoadingApps(false));
  }, [user]);

  // ========== EFFECTS ==========
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log("User authenticated, fetching data...");
      console.log("User object:", user);
      console.log("User ID:", getUserId(user));
      fetchExpos();
      fetchMyApps();
    }
  }, [isAuthenticated, user, fetchExpos, fetchMyApps]);

  // Re-fetch apps after a successful submission so status updates immediately
  useEffect(() => {
    if (submitSuccess) {
      console.log("Submission successful, refetching apps...");
      fetchMyApps();
    }
  }, [submitSuccess, fetchMyApps]);

  // Search filter
  useEffect(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      setFilteredExpos(allExpos);
      return;
    }
    setFilteredExpos(
      allExpos.filter(
        (expo) =>
          expo.title?.toLowerCase().includes(query) ||
          expo.theme?.toLowerCase().includes(query) ||
          expo.location?.toLowerCase().includes(query) ||
          expo.description?.toLowerCase().includes(query)
      )
    );
  }, [searchQuery, allExpos]);

  // ========== EVENT HANDLERS ==========
  function handleProfileChange(e) {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
  }

  function openApplyModal(expo) {
    setSelectedExpo(expo);
    setSubmitSuccess(false);
    setApiError("");
    setFieldErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setSelectedExpo(null);
    setSubmitSuccess(false);
    setApiError("");
    setFieldErrors({});
    setProfile({
      companyName: "",
      description: "",
      contactEmail: user?.email || "",
      contactPhone: "",
      products: "",
      logo: "",
    });
  }

  async function handleApply(e) {
    e.preventDefault();
    const errors = validateProfile(profile);
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    const userId = getUserId(user);
    
    if (!userId) {
      setApiError("User not authenticated. Please log in again.");
      return;
    }

    setSubmitLoading(true);
    setApiError("");

    try {
      const applicationData = {
        user: userId, // Use the normalized user ID
        applicantName: user.name || user.email,
        expo: selectedExpo._id,
        companyName: profile.companyName.trim(),
        description: profile.description.trim(),
        contactEmail: profile.contactEmail.trim(),
        contactPhone: profile.contactPhone.trim(),
        logo: profile.logo.trim(),
        products: profile.products
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        approved: null, // null for pending
      };
      
      console.log("Submitting application:", applicationData);

      const response = await axios.post(
        `${API_BASE}/exhibitor/add`,
        applicationData,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      
      console.log("Application submitted successfully:", response.data);
      setSubmitSuccess(true);
      
    } catch (err) {
      console.error("Error submitting application:", err);
      setApiError(
        err.response?.data?.message || "Submission failed. Please try again."
      );
    } finally {
      setSubmitLoading(false);
    }
  }

  function handleLogout() {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login");
  }

  function handleRefresh() {
    fetchExpos();
    fetchMyApps();
  }

  // ========== RENDER HELPERS ==========
  function FieldError({ msg }) {
    return msg ? (
      <span className="ed-field-err">
        <i className="fa fa-exclamation-circle" /> {msg}
      </span>
    ) : null;
  }

  // ========== DERIVED STATS ==========
  const approvedCount = myApps.filter((a) => a.approved === true).length;
  const rejectedCount = myApps.filter((a) => a.approved === false).length;
  const pendingCount = myApps.filter((a) => a.approved === undefined || a.approved === null).length;

  // Get approved expos for attendee tracking
  const approvedExpos = allExpos.filter(expo => {
    const app = getAppForExpo(expo._id);
    return app?.approved === true;
  });

  // Don't render anything until authentication is checked
  if (!isAuthenticated || !user) {
    return (
      <div className="ed-loading">
        <i className="fa fa-spinner fa-spin" />
        Checking authentication...
      </div>
    );
  }

  // ========== RENDER ==========
  return (
    <div className="ed-page">
      {/* SIDEBAR */}
      <aside className="ed-sidebar">
        <div className="ed-sidebar-logo">
          <div className="ed-logo-icon">
            <i className="fa fa-ticket" />
          </div>
          <span>ExpoHub</span>
        </div>

        <nav className="ed-nav">
          <a href="#" className="ed-nav-item active">
            <i className="fa fa-th-large" />
            <span>Browse Expos</span>
          </a>

          <Link to="/my-applications" className="ed-nav-item">
            <i className="fa fa-file-text-o" />
            <span>My Applications</span>
            {myApps.length > 0 && (
              <span className="ed-nav-badge">{myApps.length}</span>
            )}
          </Link>

          <Link to="/exhibitor/profile" className="ed-nav-item">
            <i className="fa fa-building" />
            <span>My Profile</span>
          </Link>

          <Link to="/my-booth" className="ed-nav-item">
            <i className="fa fa-map-marker" />
            <span>My Booth</span>
            {myApps.some(app => app.approved && app.booth) && (
              <span className="ed-nav-badge" style={{ background: "#16a34a" }}>
                <i className="fa fa-check" />
              </span>
            )}
          </Link>

          {/* Contact link */}
          <Link to="/my-contacts" className="ed-nav-item">
            <i className="fa fa-comments" />
            <span>Contact Exhibitors</span>
          </Link>

          <a href="#" className="ed-nav-item">
            <i className="fa fa-cog" />
            <span>Settings</span>
          </a>
        </nav>

        <div className="ed-sidebar-footer">
          <div className="ed-user-pill">
            <div className="ed-avatar">
              {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "E"}
            </div>
            <div className="ed-user-info">
              <span className="ed-user-name">{user?.name || user?.email || "Exhibitor"}</span>
              <span className="ed-user-role">Exhibitor</span>
            </div>
          </div>
          <button className="ed-logout" onClick={handleLogout}>
            <i className="fa fa-sign-out" />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ed-main">
        {/* Top Bar */}
        <div className="ed-topbar">
          <div>
            <h1 className="ed-page-title">Browse Expo Events</h1>
            <p className="ed-page-sub">
              {loadingExpos
                ? "Loading available expos…"
                : `${filteredExpos.length} expo${
                    filteredExpos.length !== 1 ? "s" : ""
                  } available`}
            </p>
          </div>

          <div className="ed-topbar-right">
            <div className="ed-search">
              <i className="fa fa-search" />
              <input
                type="text"
                placeholder="Search by title, theme, location…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="ed-search-clear"
                  onClick={() => setSearchQuery("")}
                  title="Clear search"
                >
                  <i className="fa fa-times" />
                </button>
              )}
            </div>

            <button
              className="ed-refresh-btn"
              onClick={handleRefresh}
              title="Refresh"
              disabled={loadingExpos || loadingApps}
            >
              <i className={`fa fa-refresh${(loadingExpos || loadingApps) ? " fa-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Stats Strip — driven by real MongoDB data */}
        <div className="ed-stats-strip">
          <StatCard
            icon="fa-calendar"
            label="Total Expos"
            value={loadingExpos ? "…" : allExpos.length}
          />
          <StatCard
            icon="fa-paper-plane"
            label="Applied"
            value={loadingApps ? "…" : myApps.length}
          />
          <StatCard
            icon="fa-check-circle"
            label="Approved"
            value={loadingApps ? "…" : approvedCount}
            highlight="approved"
          />
          <StatCard
            icon="fa-times-circle"
            label="Rejected"
            value={loadingApps ? "…" : rejectedCount}
            highlight="rejected"
          />
          <StatCard
            icon="fa-clock-o"
            label="Pending"
            value={loadingApps ? "…" : pendingCount}
            highlight="pending"
          />
        </div>

        {/* NEW: Approved Expos Section with Attendee Tracking */}
        {approvedExpos.length > 0 && (
          <div className="ed-approved-expos-section">
            <div className="ed-section-header">
              <h2 className="ed-section-title">
                <i className="fa fa-users" style={{ marginRight: '10px', color: '#f9488b' }} />
                Your Approved Expos - Attendee Tracking
              </h2>
              <p className="ed-section-subtitle">
                View how many attendees have registered for your expos
              </p>
            </div>

            <div className="ed-approved-expos-grid">
              {approvedExpos.map(expo => {
                const attendeeInfo = attendeeData[expo._id];
                const isLoading = loadingAttendees[expo._id];
                
                return (
                  <div key={expo._id} className="ed-approved-expo-card">
                    <div className="ed-approved-expo-header">
                      <h3 className="ed-approved-expo-title">{expo.title}</h3>
                      {expo.theme && (
                        <span className="ed-approved-expo-theme">{expo.theme}</span>
                      )}
                    </div>
                    
                    <div className="ed-approved-expo-details">
                      <div className="ed-approved-expo-meta">
                        <i className="fa fa-map-marker" /> {expo.location || "TBD"}
                      </div>
                      <div className="ed-approved-expo-meta">
                        <i className="fa fa-calendar" /> {formatDate(expo.startDate)} - {formatDate(expo.endDate)}
                      </div>
                    </div>

                    <div className="ed-attendee-stats">
                      {isLoading ? (
                        <div className="ed-attendee-loading">
                          <i className="fa fa-spinner fa-spin" /> Loading attendees...
                        </div>
                      ) : attendeeInfo ? (
                        <>
                          <div className="ed-attendee-count">
                            <span className="ed-attendee-number">{attendeeInfo.total}</span>
                            <span className="ed-attendee-label">Registered Attendees</span>
                          </div>
                          
                          <button 
                            className="ed-view-attendees-btn"
                            onClick={() => openAttendeeModal(expo)}
                          >
                            <i className="fa fa-users" /> View Details
                          </button>
                        </>
                      ) : (
                        <button 
                          className="ed-view-attendees-btn"
                          onClick={() => fetchAttendeesForExpo(expo._id, expo.title)}
                        >
                          <i className="fa fa-refresh" /> Load Attendees
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Expo Grid */}
        {loadingExpos ? (
          <LoadingState />
        ) : expoError ? (
          <ErrorState
            message={expoError}
            onRetry={handleRefresh}
          />
        ) : filteredExpos.length === 0 ? (
          <EmptyState
            hasSearch={!!searchQuery}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery("")}
          />
        ) : (
          <div className="ed-expo-grid">
            {filteredExpos.map((expo) => {
              const app = getAppForExpo(expo._id);
              const status = getAppStatus(expo._id);
              
              return (
                <ExpoCard
                  key={expo._id}
                  expo={expo}
                  status={status}
                  application={app}
                  onApply={openApplyModal}
                  onViewFloorPlan={setFloorPlanExpo}
                  formatDate={formatDate}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* Floor Plan Lightbox */}
      {floorPlanExpo && (
        <FloorPlanLightbox
          expo={floorPlanExpo}
          onClose={() => setFloorPlanExpo(null)}
          formatDate={formatDate}
        />
      )}

      {/* Apply Modal */}
      {modalOpen && (
        <ApplyModal
          expo={selectedExpo}
          profile={profile}
          fieldErrors={fieldErrors}
          apiError={apiError}
          submitLoading={submitLoading}
          submitSuccess={submitSuccess}
          onClose={closeModal}
          onChange={handleProfileChange}
          onSubmit={handleApply}
          formatDate={formatDate}
          FieldError={FieldError}
        />
      )}

      {/* NEW: Attendee Details Modal */}
      {showAttendeeModal && selectedExpoForAttendees && (
        <AttendeeModal
          expo={selectedExpoForAttendees}
          attendeeData={attendeeData[selectedExpoForAttendees._id]}
          loading={loadingAttendees[selectedExpoForAttendees._id]}
          onClose={() => setShowAttendeeModal(false)}
          onRefresh={() => fetchAttendeesForExpo(
            selectedExpoForAttendees._id, 
            selectedExpoForAttendees.title
          )}
          formatDate={formatDate}
          formatDateTime={formatDateTime}
        />
      )}
    </div>
  );
}

// ========== SUB-COMPONENTS ==========
function StatCard({ icon, label, value, highlight }) {
  return (
    <div className={`ed-stat-card${highlight ? ` ed-stat-${highlight}` : ""}`}>
      <div className="ed-stat-icon">
        <i className={`fa ${icon}`} />
      </div>
      <div>
        <span className="ed-stat-val">{value}</span>
        <span className="ed-stat-label">{label}</span>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="ed-loading">
      <i className="fa fa-spinner fa-spin" />
      Loading...
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="ed-error-banner">
      <i className="fa fa-exclamation-circle" /> {message}
      <button className="ed-retry-btn" onClick={onRetry}>
        <i className="fa fa-refresh" /> Retry
      </button>
    </div>
  );
}

function EmptyState({ hasSearch, searchQuery, onClearSearch }) {
  return (
    <div className="ed-empty">
      <i className={hasSearch ? "fa fa-search" : "fa fa-calendar-times-o"} />
      <p>
        {hasSearch
          ? `No expos match "${searchQuery}"`
          : "No expo events available right now."}
      </p>
      {hasSearch && (
        <button className="ed-clear-search-btn" onClick={onClearSearch}>
          Clear search
        </button>
      )}
    </div>
  );
}

function ExpoCard({ expo, status, application, onApply, onViewFloorPlan, formatDate }) {
  const [showAppDetails, setShowAppDetails] = useState(false);

  return (
    <div className="ed-expo-card">
      {/* Card Header */}
      <div className="ed-expo-card-header">
        {expo.floorPlanImage ? (
          <img
            src={`http://localhost:3000/uploads/${expo.floorPlanImage}`}
            alt={`${expo.title} floor plan`}
            className="ed-expo-floor-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
              if (e.target.parentNode) {
                const gradient = e.target.parentNode.querySelector('.ed-expo-header-gradient');
                if (gradient) gradient.style.display = 'flex';
              }
            }}
          />
        ) : null}
        <div className="ed-expo-header-gradient" style={{ display: expo.floorPlanImage ? 'none' : 'flex' }}>
          <i className="fa fa-map" />
        </div>

        <div className="ed-expo-header-overlay">
          {expo.floorPlanImage && (
            <button
              className="ed-floor-plan-btn"
              onClick={() => onViewFloorPlan(expo)}
              title="View floor plan"
            >
              <i className="fa fa-expand" /> Floor Plan
            </button>
          )}
          <div className="ed-expo-badges">
            {status === "approved" && (
              <span className="ed-status-badge approved">
                <i className="fa fa-check-circle" /> Approved
              </span>
            )}
            {status === "rejected" && (
              <span className="ed-status-badge rejected">
                <i className="fa fa-times-circle" /> Rejected
              </span>
            )}
            {status === "pending" && (
              <span className="ed-status-badge pending">
                <i className="fa fa-clock-o" /> Pending Review
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="ed-expo-card-body">
        <h3 className="ed-expo-title">{expo.title}</h3>

        {expo.theme && (
          <span className="ed-expo-theme">
            <i className="fa fa-tag" /> {expo.theme}
          </span>
        )}

        <p className="ed-expo-desc">
          {expo.description
            ? expo.description.slice(0, 110) +
              (expo.description.length > 110 ? "…" : "")
            : "No description provided."}
        </p>

        <div className="ed-expo-meta">
          {expo.location && (
            <span>
              <i className="fa fa-map-marker" /> {expo.location}
            </span>
          )}
          {expo.startDate && (
            <span>
              <i className="fa fa-calendar" /> {formatDate(expo.startDate)} –{" "}
              {formatDate(expo.endDate)}
            </span>
          )}
        </div>

        {/* Show saved application details from MongoDB if applied - Now as dropdown */}
        {application && (
          <div className="ed-app-dropdown">
            <div 
              className="ed-app-dropdown-header"
              onClick={() => setShowAppDetails(!showAppDetails)}
            >
              <div className="ed-app-dropdown-header-left">
                <i className="fa fa-building" /> 
                <span>Your Application</span>
                <span className={`ed-status-indicator ${
                  application.approved === true ? 'approved' : 
                  application.approved === false ? 'rejected' : 'pending'
                }`}>
                  {application.approved === true ? '✓ Approved' : 
                   application.approved === false ? '✗ Rejected' : '⏳ Pending'}
                </span>
              </div>
              <i className={`fa fa-chevron-${showAppDetails ? 'up' : 'down'}`} />
            </div>
            
            {showAppDetails && (
              <div className="ed-app-dropdown-body">
                <div className="ed-app-summary-body">
                  <span>
                    <strong>Company:</strong> {application.companyName}
                  </span>
                  {application.contactEmail && (
                    <span>
                      <strong>Email:</strong> {application.contactEmail}
                    </span>
                  )}
                  {application.products?.length > 0 && (
                    <span>
                      <strong>Products:</strong>{" "}
                      {application.products.join(", ")}
                    </span>
                  )}
                  <span>
                    <strong>Submitted:</strong>{" "}
                    {formatDate(application.createdAt)}
                  </span>
                  {application.booth && (
                    <span className="ed-booth-info">
                      <i className="fa fa-map-marker" style={{ color: "#f9488b" }} />
                      <strong>Assigned Booth:</strong>{" "}
                      {application.booth.boothNumber || application.booth}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="ed-expo-card-footer">
        {status === "approved" ? (
          <button className="ed-btn-applied approved" disabled>
            <i className="fa fa-check-circle" /> Approved
          </button>
        ) : status === "rejected" ? (
          <button className="ed-btn-applied rejected" disabled>
            <i className="fa fa-times-circle" /> Rejected
          </button>
        ) : status === "pending" ? (
          <button className="ed-btn-applied pending" disabled>
            <i className="fa fa-clock-o" /> Pending Review
          </button>
        ) : (
          <button className="ed-btn-apply" onClick={() => onApply(expo)}>
            <i className="fa fa-paper-plane" /> Apply Now
          </button>
        )}
      </div>
    </div>
  );
}

// NEW: Attendee Modal Component
function AttendeeModal({ expo, attendeeData, loading, onClose, onRefresh, formatDate, formatDateTime }) {
  if (!expo) return null;

  return (
    <div
      className="ed-modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ed-modal" style={{ maxWidth: "800px" }}>
        {/* Modal Header */}
        <div className="ed-modal-header">
          <div>
            <div className="ed-modal-badge">
              <i className="fa fa-users" /> Registered Attendees
            </div>
            <h2 className="ed-modal-title">{expo.title}</h2>
            <div className="ed-modal-subtitle">
              <i className="fa fa-map-marker" /> {expo.location || "TBD"} &nbsp;·&nbsp;
              <i className="fa fa-calendar" /> {formatDate(expo.startDate)} - {formatDate(expo.endDate)}
            </div>
          </div>
          <button className="ed-modal-close" onClick={onClose}>
            <i className="fa fa-times" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="ed-modal-body">
          {loading ? (
            <div className="ed-loading" style={{ padding: "40px" }}>
              <i className="fa fa-spinner fa-spin" /> Loading attendees...
            </div>
          ) : attendeeData && attendeeData.total > 0 ? (
            <>
              {/* Summary Stats */}
              <div className="ed-attendee-summary">
                <div className="ed-attendee-summary-card">
                  <div className="ed-attendee-summary-icon">
                    <i className="fa fa-users" />
                  </div>
                  <div>
                    <span className="ed-attendee-summary-value">{attendeeData.total}</span>
                    <span className="ed-attendee-summary-label">Total Attendees</span>
                  </div>
                </div>
                <button className="ed-refresh-btn" onClick={onRefresh} title="Refresh">
                  <i className="fa fa-refresh" />
                </button>
              </div>

              {/* Attendee List */}
              <div className="ed-attendee-list">
                <table className="ed-attendee-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Attendee</th>
                      <th>Contact</th>
                      <th>Ticket ID</th>
                      <th>Registered On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendeeData.attendees.map((item, index) => (
                      <tr key={item.registrationId}>
                        <td>{index + 1}</td>
                        <td>
                          <div className="ed-attendee-info">
                            <div className="ed-attendee-avatar">
                              {item.attendee.name?.[0]?.toUpperCase() || "A"}
                            </div>
                            <div>
                              <div className="ed-attendee-name">{item.attendee.name || "—"}</div>
                              {item.attendee.profileImage && (
                                <small>Has profile image</small>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="ed-attendee-contact">
                            <div><i className="fa fa-envelope" /> {item.attendee.email}</div>
                            {item.attendee.phone && (
                              <div><i className="fa fa-phone" /> {item.attendee.phone}</div>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="ed-ticket-id">{item.ticketId}</span>
                        </td>
                        <td>{formatDateTime(item.registeredAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="ed-empty" style={{ padding: "40px" }}>
              <i className="fa fa-users" style={{ fontSize: "48px", opacity: 0.5 }} />
              <p>No attendees registered for this expo yet.</p>
              <button className="ed-refresh-btn" onClick={onRefresh}>
                <i className="fa fa-refresh" /> Refresh
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="ed-modal-footer">
          <button className="ed-btn-cancel" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function FloorPlanLightbox({ expo, onClose, formatDate }) {
  return (
    <div className="ed-lightbox-overlay" onClick={onClose}>
      <div className="ed-lightbox" onClick={(e) => e.stopPropagation()}>
        <div className="ed-lightbox-header">
          <div>
            <span className="ed-lightbox-label">
              <i className="fa fa-map" /> Floor Plan
            </span>
            <h3 className="ed-lightbox-title">{expo.title}</h3>
            {expo.location && (
              <span className="ed-lightbox-meta">
                <i className="fa fa-map-marker" /> {expo.location}
                {expo.startDate && (
                  <>
                    &nbsp;·&nbsp;
                    <i className="fa fa-calendar" />{" "}
                    {formatDate(expo.startDate)} – {formatDate(expo.endDate)}
                  </>
                )}
              </span>
            )}
          </div>
          <div className="ed-lightbox-actions">
            <a
              href={`http://localhost:3000/uploads/${expo.floorPlanImage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ed-lightbox-open-btn"
              title="Open full size"
            >
              <i className="fa fa-external-link" />
            </a>
            <button
              className="ed-lightbox-close"
              onClick={onClose}
              title="Close"
            >
              <i className="fa fa-times" />
            </button>
          </div>
        </div>

        <div className="ed-lightbox-img-wrap">
          <img
            src={`http://localhost:3000/uploads/${expo.floorPlanImage}`}
            alt={`${expo.title} floor plan`}
            className="ed-lightbox-img"
          />
        </div>
      </div>
    </div>
  );
}

function ApplyModal({
  expo,
  profile,
  fieldErrors,
  apiError,
  submitLoading,
  submitSuccess,
  onClose,
  onChange,
  onSubmit,
  formatDate,
  FieldError,
}) {
  if (submitSuccess) {
    return (
      <div
        className="ed-modal-overlay"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="ed-modal">
          <div className="ed-modal-header">
            <div>
              <div className="ed-modal-badge">
                <i className="fa fa-building" /> Exhibitor Application
              </div>
              <h2 className="ed-modal-title">Application Submitted!</h2>
            </div>
            <button className="ed-modal-close" onClick={onClose}>
              <i className="fa fa-times" />
            </button>
          </div>

          <div className="ed-modal-success">
            <div className="ed-modal-success-icon">
              <i className="fa fa-check" />
            </div>
            <h3>Request Sent to Admin</h3>
            <p>
              Your exhibitor profile has been submitted for{" "}
              <strong>{expo?.title}</strong>. The admin will review your
              application and approve or decline it shortly.
            </p>
            <div className="ed-modal-success-actions">
              <button className="ed-btn-apply" onClick={onClose}>
                <i className="fa fa-th-large" /> Browse More Expos
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="ed-modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ed-modal">
        {/* Modal Header */}
        <div className="ed-modal-header">
          <div>
            <div className="ed-modal-badge">
              <i className="fa fa-building" /> Exhibitor Application
            </div>
            <h2 className="ed-modal-title">Apply for: {expo?.title}</h2>
          </div>
          <button className="ed-modal-close" onClick={onClose}>
            <i className="fa fa-times" />
          </button>
        </div>

        <div className="ed-modal-body">
          {/* Expo Summary */}
          <div className="ed-modal-expo-strip">
            <div className="ed-modal-expo-icon">
              <i className="fa fa-calendar" />
            </div>
            <div className="ed-modal-expo-info">
              <strong>{expo?.title}</strong>
              <span>
                {expo?.location && (
                  <>
                    <i className="fa fa-map-marker" /> {expo.location}
                    &nbsp;·&nbsp;
                  </>
                )}
                <i className="fa fa-calendar" /> {formatDate(expo?.startDate)}{" "}
                – {formatDate(expo?.endDate)}
              </span>
            </div>
          </div>

          <p className="ed-modal-intro">
            Complete your exhibitor profile below. This information will be
            visible to event organizers and attendees once approved.
          </p>

          {apiError && (
            <div className="ed-api-error">
              <i className="fa fa-exclamation-circle" /> {apiError}
            </div>
          )}

          <form onSubmit={onSubmit} noValidate>
            <div className="ed-form-grid">
              {/* Company Name */}
              <div
                className={`ed-form-group ed-span-2${
                  fieldErrors.companyName ? " has-error" : ""
                }`}
              >
                <label htmlFor="companyName">
                  Company Name <span className="ed-required">*</span>
                </label>
                <div className="ed-input-wrap">
                  <i className="fa fa-building" />
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    placeholder="Acme Corporation"
                    value={profile.companyName}
                    onChange={onChange}
                    disabled={submitLoading}
                  />
                </div>
                <FieldError msg={fieldErrors.companyName} />
              </div>

              {/* Contact Email */}
              <div
                className={`ed-form-group${
                  fieldErrors.contactEmail ? " has-error" : ""
                }`}
              >
                <label htmlFor="contactEmail">
                  Contact Email <span className="ed-required">*</span>
                </label>
                <div className="ed-input-wrap">
                  <i className="fa fa-envelope" />
                  <input
                    id="contactEmail"
                    name="contactEmail"
                    type="email"
                    placeholder="contact@company.com"
                    value={profile.contactEmail}
                    onChange={onChange}
                    disabled={submitLoading}
                  />
                </div>
                <FieldError msg={fieldErrors.contactEmail} />
              </div>

              {/* Contact Phone */}
              <div className="ed-form-group">
                <label htmlFor="contactPhone">Contact Phone</label>
                <div className="ed-input-wrap">
                  <i className="fa fa-phone" />
                  <input
                    id="contactPhone"
                    name="contactPhone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={profile.contactPhone}
                    onChange={onChange}
                    disabled={submitLoading}
                  />
                </div>
              </div>

              {/* Logo URL */}
              <div className="ed-form-group">
                <label htmlFor="logo">
                  Logo URL{" "}
                  <span className="ed-optional">(optional)</span>
                </label>
                <div className="ed-input-wrap">
                  <i className="fa fa-image" />
                  <input
                    id="logo"
                    name="logo"
                    type="url"
                    placeholder="https://yourcompany.com/logo.png"
                    value={profile.logo}
                    onChange={onChange}
                    disabled={submitLoading}
                  />
                </div>
              </div>

              {/* Products */}
              <div className="ed-form-group ed-span-2">
                <label htmlFor="products">
                  Products / Services{" "}
                  <span className="ed-optional">(comma-separated)</span>
                </label>
                <div className="ed-input-wrap">
                  <i className="fa fa-tag" />
                  <input
                    id="products"
                    name="products"
                    type="text"
                    placeholder="Product A, Service B, Solution C"
                    value={profile.products}
                    onChange={onChange}
                    disabled={submitLoading}
                  />
                </div>
              </div>

              {/* Description */}
              <div
                className={`ed-form-group ed-span-2${
                  fieldErrors.description ? " has-error" : ""
                }`}
              >
                <label htmlFor="description">
                  Company Description <span className="ed-required">*</span>
                </label>
                <div className="ed-input-wrap ed-textarea-wrap">
                  <i className="fa fa-align-left" />
                  <textarea
                    id="description"
                    name="description"
                    placeholder="Tell attendees about your company, what you offer, and why they should visit your booth…"
                    rows={4}
                    value={profile.description}
                    onChange={onChange}
                    disabled={submitLoading}
                  />
                </div>
                <FieldError msg={fieldErrors.description} />
              </div>
            </div>

            <div className="ed-modal-note">
              <i className="fa fa-info-circle" />
              Your application will be sent to the admin for review. You'll be
              notified once it's approved.
            </div>

            <div className="ed-modal-actions">
              <button
                type="button"
                className="ed-btn-cancel"
                onClick={onClose}
                disabled={submitLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ed-btn-apply"
                disabled={submitLoading}
              >
                {submitLoading ? (
                  <>
                    <i className="fa fa-spinner fa-spin" /> Submitting…
                  </>
                ) : (
                  <>
                    <i className="fa fa-paper-plane" /> Submit Application
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ExhibitorDashboard;




// /* eslint-disable no-unused-vars */
// import React, { useState, useEffect, useCallback } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./assets/Exhibitordashboard.css";

// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// // ========== HELPERS (defined outside component to avoid re-creation) ==========
// function getUser() {
//   try {
//     // Try to get from localStorage first
//     const localUser = localStorage.getItem("user");
//     if (localUser) {
//       const parsed = JSON.parse(localUser);
//       console.log("User from localStorage:", parsed);
//       return parsed;
//     }
    
//     // Then try sessionStorage
//     const sessionUser = sessionStorage.getItem("user");
//     if (sessionUser) {
//       const parsed = JSON.parse(sessionUser);
//       console.log("User from sessionStorage:", parsed);
//       return parsed;
//     }
    
//     console.log("No user found in storage");
//     return null;
//   } catch (error) {
//     console.error("Error parsing user:", error);
//     return null;
//   }
// }

// function getToken() {
//   const token = localStorage.getItem("token") || sessionStorage.getItem("token") || "";
//   console.log("Token found:", token ? "Yes" : "No");
//   return token;
// }

// function formatDate(d) {
//   return d
//     ? new Date(d).toLocaleDateString("en-US", {
//         day: "numeric",
//         month: "short",
//         year: "numeric",
//       })
//     : "—";
// }

// // ========== MAIN COMPONENT ==========
// function ExhibitorDashboard() {
//   const navigate = useNavigate();
//   const [user, setUser] = useState(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);

//   // Expos state
//   const [allExpos, setAllExpos] = useState([]);
//   const [filteredExpos, setFilteredExpos] = useState([]);
//   const [loadingExpos, setLoadingExpos] = useState(true);
//   const [expoError, setExpoError] = useState("");
//   const [searchQuery, setSearchQuery] = useState("");

//   // My applications state
//   const [myApps, setMyApps] = useState([]);
//   const [loadingApps, setLoadingApps] = useState(true);
//   const [appsError, setAppsError] = useState("");

//   // Floor plan lightbox
//   const [floorPlanExpo, setFloorPlanExpo] = useState(null);

//   // Apply modal state
//   const [modalOpen, setModalOpen] = useState(false);
//   const [selectedExpo, setSelectedExpo] = useState(null);
//   const [submitSuccess, setSubmitSuccess] = useState(false);
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [apiError, setApiError] = useState("");
//   const [fieldErrors, setFieldErrors] = useState({});

//   // Profile form state
//   const [profile, setProfile] = useState({
//     companyName: "",
//     description: "",
//     contactEmail: "",
//     contactPhone: "",
//     products: "",
//     logo: "",
//   });

//   // Helper function to get user ID (handles both _id and id)
//   const getUserId = (userObj) => {
//     if (!userObj) return null;
//     return userObj._id || userObj.id || null;
//   };

//   // ========== CHECK AUTHENTICATION ==========
//   useEffect(() => {
//     const checkAuth = () => {
//       const currentUser = getUser();
//       const token = getToken();
      
//       console.log("Auth check - User:", currentUser);
//       console.log("Auth check - Token:", token);
//       console.log("User ID from helper:", getUserId(currentUser));
      
//       if (!currentUser || !token) {
//         console.log("No user or token, redirecting to login");
//         navigate("/login");
//         return false;
//       }
      
//       if (currentUser.role !== "exhibitor") {
//         console.log("User role is not exhibitor:", currentUser.role);
//         navigate("/");
//         return false;
//       }
      
//       // Normalize user object to have _id
//       const normalizedUser = {
//         ...currentUser,
//         _id: currentUser._id || currentUser.id // Ensure _id exists
//       };
      
//       setUser(normalizedUser);
//       setProfile(prev => ({
//         ...prev,
//         contactEmail: normalizedUser.email || ""
//       }));
//       setIsAuthenticated(true);
//       return true;
//     };
    
//     checkAuth();
//   }, [navigate]);

//   // ========== VALIDATION ==========
//   function validateProfile(formData) {
//     const errors = {};
//     if (!formData.companyName.trim())
//       errors.companyName = "Company name is required.";
//     if (!formData.contactEmail.trim())
//       errors.contactEmail = "Contact email is required.";
//     else if (!/\S+@\S+\.\S+/.test(formData.contactEmail))
//       errors.contactEmail = "Enter a valid email.";
//     if (!formData.description.trim())
//       errors.description = "A short description is required.";
//     return errors;
//   }

//   // ========== STATUS LOOKUP ==========
//   // Returns the full application object (or null) for a given expoId
//   function getAppForExpo(expoId) {
//     if (!expoId || !myApps.length) return null;
    
//     return myApps.find((app) => {
//       // Handle different possible expo field structures
//       const appExpoId = app.expo?._id || app.expo;
//       return appExpoId?.toString() === expoId?.toString();
//     }) || null;
//   }

//   // Returns "approved" | "rejected" | "pending" | null
//   // function getAppStatus(expoId) {
//   //   const app = getAppForExpo(expoId);
//   //   if (!app) return null;
    
//   //   // If approved is false, it's rejected (since it was reviewed and denied)
//   //   // If approved is true, it's approved
//   //   // If approved is undefined/null (new applications), they're pending
//   //   if (app.approved === true) return "approved";
//   //   if (app.approved === false) return "rejected";
//   //   return "pending";
//   // }

//   // Returns "approved" | "rejected" | "pending" | null
// function getAppStatus(expoId) {
//   const app = getAppForExpo(expoId);
//   if (!app) return null;
  
//   // If approved is true, it's approved
//   // If approved is false, it's rejected
//   // If approved is null or undefined, it's pending
//   if (app.approved === true) return "approved";
//   if (app.approved === false) return "rejected";
//   return "pending";
// }

//   // ========== DATA FETCHING ==========
//   const fetchExpos = useCallback(() => {
//     setLoadingExpos(true);
//     setExpoError("");

//     axios
//       .get(`${API_BASE}/expo/list`)
//       .then((res) => {
//         const data = res.data.data || res.data || [];
//         const expoList = Array.isArray(data) ? data : [];
//         console.log("Fetched expos:", expoList.length);
//         setAllExpos(expoList);
//         setFilteredExpos(expoList);
//       })
//       .catch((err) => {
//         console.error("Error fetching expos:", err);
//         setExpoError("Failed to load expos. Please try refreshing.");
//       })
//       .finally(() => setLoadingExpos(false));
//   }, []);

//   const fetchMyApps = useCallback(() => {
//     const userId = getUserId(user);
    
//     if (!userId) {
//       console.log("Cannot fetch apps: No user ID", user);
//       setLoadingApps(false);
//       return;
//     }
    
//     setLoadingApps(true);
//     setAppsError("");

//     console.log("Fetching applications for user ID:", userId);
//     console.log("Using token:", getToken() ? "Yes" : "No");

//     axios
//       .get(`${API_BASE}/exhibitor/list`, {
//         headers: { Authorization: `Bearer ${getToken()}` },
//       })
//       .then((res) => {
//         const all = res.data.data || res.data || [];
//         const allList = Array.isArray(all) ? all : [];
        
//         console.log("All applications from API:", allList);
//         console.log("Current user object:", user);

//         // More robust filtering to match user's applications
//         const mine = allList.filter((application) => {
//           // Handle different possible user field structures
//           const appUser = application.user;
          
//           if (!appUser) {
//             return false;
//           }
          
//           // Get the user ID from the application
//           let appUserId = null;
          
//           if (typeof appUser === 'object') {
//             appUserId = appUser._id || appUser.id;
//           } else if (typeof appUser === 'string') {
//             appUserId = appUser;
//           }
          
//           if (!appUserId) return false;
          
//           // Compare as strings
//           const matches = appUserId.toString() === userId.toString();
          
//           if (matches) {
//             console.log("Found matching application:", {
//               appId: application._id,
//               companyName: application.companyName,
//               approved: application.approved
//             });
//           }
          
//           return matches;
//         });
        
//         console.log(`Filtered ${mine.length} applications for user ${userId}:`, mine);
//         setMyApps(mine);
        
//         if (mine.length === 0) {
//           console.log("No applications found for this user");
//         }
//       })
//       .catch((err) => {
//         console.error("Error fetching applications:", err);
//         setAppsError("Failed to load your applications.");
//         setMyApps([]);
//       })
//       .finally(() => setLoadingApps(false));
//   }, [user]);

//   // ========== EFFECTS ==========
//   useEffect(() => {
//     if (isAuthenticated && user) {
//       console.log("User authenticated, fetching data...");
//       console.log("User object:", user);
//       console.log("User ID:", getUserId(user));
//       fetchExpos();
//       fetchMyApps();
//     }
//   }, [isAuthenticated, user, fetchExpos, fetchMyApps]);

//   // Re-fetch apps after a successful submission so status updates immediately
//   useEffect(() => {
//     if (submitSuccess) {
//       console.log("Submission successful, refetching apps...");
//       fetchMyApps();
//     }
//   }, [submitSuccess, fetchMyApps]);

//   // Search filter
//   useEffect(() => {
//     const query = searchQuery.trim().toLowerCase();
//     if (!query) {
//       setFilteredExpos(allExpos);
//       return;
//     }
//     setFilteredExpos(
//       allExpos.filter(
//         (expo) =>
//           expo.title?.toLowerCase().includes(query) ||
//           expo.theme?.toLowerCase().includes(query) ||
//           expo.location?.toLowerCase().includes(query) ||
//           expo.description?.toLowerCase().includes(query)
//       )
//     );
//   }, [searchQuery, allExpos]);

//   // Debug effect to log state changes
//   useEffect(() => {
//     console.log("Current myApps state:", myApps);
//     console.log("Approved count:", myApps.filter(a => a.approved === true).length);
//     console.log("Rejected count:", myApps.filter(a => a.approved === false).length);
//     console.log("Pending count:", myApps.filter(a => a.approved === undefined || a.approved === null).length);
//   }, [myApps]);

//   // ========== EVENT HANDLERS ==========
//   function handleProfileChange(e) {
//     const { name, value } = e.target;
//     setProfile((prev) => ({ ...prev, [name]: value }));
//     if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
//     if (apiError) setApiError("");
//   }

//   function openApplyModal(expo) {
//     setSelectedExpo(expo);
//     setSubmitSuccess(false);
//     setApiError("");
//     setFieldErrors({});
//     setModalOpen(true);
//   }

//   function closeModal() {
//     setModalOpen(false);
//     setSelectedExpo(null);
//     setSubmitSuccess(false);
//     setApiError("");
//     setFieldErrors({});
//     setProfile({
//       companyName: "",
//       description: "",
//       contactEmail: user?.email || "",
//       contactPhone: "",
//       products: "",
//       logo: "",
//     });
//   }

//   async function handleApply(e) {
//     e.preventDefault();
//     const errors = validateProfile(profile);
//     if (Object.keys(errors).length) {
//       setFieldErrors(errors);
//       return;
//     }

//     const userId = getUserId(user);
    
//     if (!userId) {
//       setApiError("User not authenticated. Please log in again.");
//       return;
//     }

//     setSubmitLoading(true);
//     setApiError("");

//     try {
//       const applicationData = {
//         user: userId, // Use the normalized user ID
//         applicantName: user.name || user.email,
//         expo: selectedExpo._id,
//         companyName: profile.companyName.trim(),
//         description: profile.description.trim(),
//         contactEmail: profile.contactEmail.trim(),
//         contactPhone: profile.contactPhone.trim(),
//         logo: profile.logo.trim(),
//         products: profile.products
//           .split(",")
//           .map((s) => s.trim())
//           .filter(Boolean),
//         approved: null,
//       };
      
//       console.log("Submitting application:", applicationData);

//       const response = await axios.post(
//         `${API_BASE}/exhibitor/add`,
//         applicationData,
//         { headers: { Authorization: `Bearer ${getToken()}` } }
//       );
      
//       console.log("Application submitted successfully:", response.data);
//       setSubmitSuccess(true);
      
//     } catch (err) {
//       console.error("Error submitting application:", err);
//       setApiError(
//         err.response?.data?.message || "Submission failed. Please try again."
//       );
//     } finally {
//       setSubmitLoading(false);
//     }
//   }

//   function handleLogout() {
//     localStorage.clear();
//     sessionStorage.clear();
//     navigate("/login");
//   }

//   function handleRefresh() {
//     fetchExpos();
//     fetchMyApps();
//   }

//   // ========== RENDER HELPERS ==========
//   function FieldError({ msg }) {
//     return msg ? (
//       <span className="ed-field-err">
//         <i className="fa fa-exclamation-circle" /> {msg}
//       </span>
//     ) : null;
//   }

//   // ========== DERIVED STATS ==========
//   const approvedCount = myApps.filter((a) => a.approved === true).length;
//   const rejectedCount = myApps.filter((a) => a.approved === false).length;
//   const pendingCount = myApps.filter((a) => a.approved === undefined || a.approved === null).length;

//   // Don't render anything until authentication is checked
//   if (!isAuthenticated || !user) {
//     return (
//       <div className="ed-loading">
//         <i className="fa fa-spinner fa-spin" />
//         Checking authentication...
//       </div>
//     );
//   }

//   // ========== RENDER ==========
//   return (
//     <div className="ed-page">
//       {/* SIDEBAR */}
//       {/* SIDEBAR */}
// <aside className="ed-sidebar">
//   <div className="ed-sidebar-logo">
//     <div className="ed-logo-icon">
//       <i className="fa fa-ticket" />
//     </div>
//     <span>ExpoHub</span>
//   </div>

//   <nav className="ed-nav">
//     <a href="#" className="ed-nav-item active">
//       <i className="fa fa-th-large" />
//       <span>Browse Expos</span>
//     </a>

//     <Link to="/my-applications" className="ed-nav-item">
//       <i className="fa fa-file-text-o" />
//       <span>My Applications</span>
//       {myApps.length > 0 && (
//         <span className="ed-nav-badge">{myApps.length}</span>
//       )}
//     </Link>

//     <Link to="/exhibitor/profile" className="ed-nav-item">
//       <i className="fa fa-building" />
//       <span>My Profile</span>
//     </Link>

//     <Link to="/my-booth" className="ed-nav-item">
//       <i className="fa fa-map-marker" />
//       <span>My Booth</span>
//       {myApps.some(app => app.approved && app.booth) && (
//         <span className="ed-nav-badge" style={{ background: "#16a34a" }}>
//           <i className="fa fa-check" />
//         </span>
//       )}
//     </Link>

//     {/* Add Contact link here */}
//     <Link to="/my-contacts" className="ed-nav-item">
//       <i className="fa fa-comments" />
//       <span>Contact Exhibitors</span>
//       {/* Optional: Show unread messages count */}
//       {/* {unreadMessages > 0 && (
//         <span className="ed-nav-badge" style={{ background: "#f9488b" }}>
//           {unreadMessages}
//         </span>
//       )} */}
//     </Link>

//     <a href="#" className="ed-nav-item">
//       <i className="fa fa-cog" />
//       <span>Settings</span>
//     </a>
//   </nav>

//   <div className="ed-sidebar-footer">
//     <div className="ed-user-pill">
//       <div className="ed-avatar">
//         {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "E"}
//       </div>
//       <div className="ed-user-info">
//         <span className="ed-user-name">{user?.name || user?.email || "Exhibitor"}</span>
//         <span className="ed-user-role">Exhibitor</span>
//       </div>
//     </div>
//     <button className="ed-logout" onClick={handleLogout}>
//       <i className="fa fa-sign-out" />
//     </button>
//   </div>
// </aside>

//       {/* MAIN CONTENT */}
//       <main className="ed-main">
//         {/* Top Bar */}
//         <div className="ed-topbar">
//           <div>
//             <h1 className="ed-page-title">Browse Expo Events</h1>
//             <p className="ed-page-sub">
//               {loadingExpos
//                 ? "Loading available expos…"
//                 : `${filteredExpos.length} expo${
//                     filteredExpos.length !== 1 ? "s" : ""
//                   } available`}
//             </p>
//           </div>

//           <div className="ed-topbar-right">
//             <div className="ed-search">
//               <i className="fa fa-search" />
//               <input
//                 type="text"
//                 placeholder="Search by title, theme, location…"
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//               />
//               {searchQuery && (
//                 <button
//                   className="ed-search-clear"
//                   onClick={() => setSearchQuery("")}
//                   title="Clear search"
//                 >
//                   <i className="fa fa-times" />
//                 </button>
//               )}
//             </div>

//             <button
//               className="ed-refresh-btn"
//               onClick={handleRefresh}
//               title="Refresh"
//               disabled={loadingExpos || loadingApps}
//             >
//               <i className={`fa fa-refresh${(loadingExpos || loadingApps) ? " fa-spin" : ""}`} />
//             </button>
//           </div>
//         </div>

//         {/* Stats Strip — driven by real MongoDB data */}
//         <div className="ed-stats-strip">
//           <StatCard
//             icon="fa-calendar"
//             label="Total Expos"
//             value={loadingExpos ? "…" : allExpos.length}
//           />
//           <StatCard
//             icon="fa-paper-plane"
//             label="Applied"
//             value={loadingApps ? "…" : myApps.length}
//           />
//           <StatCard
//             icon="fa-check-circle"
//             label="Approved"
//             value={loadingApps ? "…" : approvedCount}
//             highlight="approved"
//           />
//           <StatCard
//             icon="fa-times-circle"
//             label="Rejected"
//             value={loadingApps ? "…" : rejectedCount}
//             highlight="rejected"
//           />
//           <StatCard
//             icon="fa-clock-o"
//             label="Pending"
//             value={loadingApps ? "…" : pendingCount}
//             highlight="pending"
//           />
//         </div>

//         {/* Expo Grid */}
//         {loadingExpos ? (
//           <LoadingState />
//         ) : expoError ? (
//           <ErrorState
//             message={expoError}
//             onRetry={handleRefresh}
//           />
//         ) : filteredExpos.length === 0 ? (
//           <EmptyState
//             hasSearch={!!searchQuery}
//             searchQuery={searchQuery}
//             onClearSearch={() => setSearchQuery("")}
//           />
//         ) : (
//           <div className="ed-expo-grid">
//             {filteredExpos.map((expo) => {
//               const app = getAppForExpo(expo._id);
//               const status = getAppStatus(expo._id);
              
//               return (
//                 <ExpoCard
//                   key={expo._id}
//                   expo={expo}
//                   status={status}
//                   application={app}
//                   onApply={openApplyModal}
//                   onViewFloorPlan={setFloorPlanExpo}
//                   formatDate={formatDate}
//                 />
//               );
//             })}
//           </div>
//         )}
//       </main>

//       {/* Floor Plan Lightbox */}
//       {floorPlanExpo && (
//         <FloorPlanLightbox
//           expo={floorPlanExpo}
//           onClose={() => setFloorPlanExpo(null)}
//           formatDate={formatDate}
//         />
//       )}

//       {/* Apply Modal */}
//       {modalOpen && (
//         <ApplyModal
//           expo={selectedExpo}
//           profile={profile}
//           fieldErrors={fieldErrors}
//           apiError={apiError}
//           submitLoading={submitLoading}
//           submitSuccess={submitSuccess}
//           onClose={closeModal}
//           onChange={handleProfileChange}
//           onSubmit={handleApply}
//           formatDate={formatDate}
//           FieldError={FieldError}
//         />
//       )}
//     </div>
//   );
// }

// // ========== SUB-COMPONENTS ==========
// function StatCard({ icon, label, value, highlight }) {
//   return (
//     <div className={`ed-stat-card${highlight ? ` ed-stat-${highlight}` : ""}`}>
//       <div className="ed-stat-icon">
//         <i className={`fa ${icon}`} />
//       </div>
//       <div>
//         <span className="ed-stat-val">{value}</span>
//         <span className="ed-stat-label">{label}</span>
//       </div>
//     </div>
//   );
// }

// function LoadingState() {
//   return (
//     <div className="ed-loading">
//       <i className="fa fa-spinner fa-spin" />
//       Loading...
//     </div>
//   );
// }

// function ErrorState({ message, onRetry }) {
//   return (
//     <div className="ed-error-banner">
//       <i className="fa fa-exclamation-circle" /> {message}
//       <button className="ed-retry-btn" onClick={onRetry}>
//         <i className="fa fa-refresh" /> Retry
//       </button>
//     </div>
//   );
// }

// function EmptyState({ hasSearch, searchQuery, onClearSearch }) {
//   return (
//     <div className="ed-empty">
//       <i className={hasSearch ? "fa fa-search" : "fa fa-calendar-times-o"} />
//       <p>
//         {hasSearch
//           ? `No expos match "${searchQuery}"`
//           : "No expo events available right now."}
//       </p>
//       {hasSearch && (
//         <button className="ed-clear-search-btn" onClick={onClearSearch}>
//           Clear search
//         </button>
//       )}
//     </div>
//   );
// }

// function ExpoCard({ expo, status, application, onApply, onViewFloorPlan, formatDate }) {
//   const [showAppDetails, setShowAppDetails] = useState(false);

//   return (
//     <div className="ed-expo-card">
//       {/* Card Header */}
//       <div className="ed-expo-card-header">
//         {expo.floorPlanImage ? (
//           <img
//             src={`http://localhost:3000/uploads/${expo.floorPlanImage}`}
//             alt={`${expo.title} floor plan`}
//             className="ed-expo-floor-img"
//             onError={(e) => {
//               e.target.onerror = null;
//               e.target.style.display = 'none';
//               if (e.target.parentNode) {
//                 const gradient = e.target.parentNode.querySelector('.ed-expo-header-gradient');
//                 if (gradient) gradient.style.display = 'flex';
//               }
//             }}
//           />
//         ) : null}
//         <div className="ed-expo-header-gradient" style={{ display: expo.floorPlanImage ? 'none' : 'flex' }}>
//           <i className="fa fa-map" />
//         </div>

//         <div className="ed-expo-header-overlay">
//           {expo.floorPlanImage && (
//             <button
//               className="ed-floor-plan-btn"
//               onClick={() => onViewFloorPlan(expo)}
//               title="View floor plan"
//             >
//               <i className="fa fa-expand" /> Floor Plan
//             </button>
//           )}
//           <div className="ed-expo-badges">
//             {status === "approved" && (
//               <span className="ed-status-badge approved">
//                 <i className="fa fa-check-circle" /> Approved
//               </span>
//             )}
//             {status === "rejected" && (
//               <span className="ed-status-badge rejected">
//                 <i className="fa fa-times-circle" /> Rejected
//               </span>
//             )}
//             {status === "pending" && (
//               <span className="ed-status-badge pending">
//                 <i className="fa fa-clock-o" /> Pending Review
//               </span>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Card Body */}
//       <div className="ed-expo-card-body">
//         <h3 className="ed-expo-title">{expo.title}</h3>

//         {expo.theme && (
//           <span className="ed-expo-theme">
//             <i className="fa fa-tag" /> {expo.theme}
//           </span>
//         )}

//         <p className="ed-expo-desc">
//           {expo.description
//             ? expo.description.slice(0, 110) +
//               (expo.description.length > 110 ? "…" : "")
//             : "No description provided."}
//         </p>

//         <div className="ed-expo-meta">
//           {expo.location && (
//             <span>
//               <i className="fa fa-map-marker" /> {expo.location}
//             </span>
//           )}
//           {expo.startDate && (
//             <span>
//               <i className="fa fa-calendar" /> {formatDate(expo.startDate)} –{" "}
//               {formatDate(expo.endDate)}
//             </span>
//           )}
//         </div>

//         {/* Show saved application details from MongoDB if applied - Now as dropdown */}
//         {application && (
//           <div className="ed-app-dropdown">
//             <div 
//               className="ed-app-dropdown-header"
//               onClick={() => setShowAppDetails(!showAppDetails)}
//             >
//               <div className="ed-app-dropdown-header-left">
//                 <i className="fa fa-building" /> 
//                 <span>Your Application</span>
//                 <span className={`ed-status-indicator ${
//                   application.approved === true ? 'approved' : 
//                   application.approved === false ? 'rejected' : 'pending'
//                 }`}>
//                   {application.approved === true ? '✓ Approved' : 
//                    application.approved === false ? '✗ Rejected' : '⏳ Pending'}
//                 </span>
//               </div>
//               <i className={`fa fa-chevron-${showAppDetails ? 'up' : 'down'}`} />
//             </div>
            
//             {showAppDetails && (
//               <div className="ed-app-dropdown-body">
//                 <div className="ed-app-summary-body">
//                   <span>
//                     <strong>Company:</strong> {application.companyName}
//                   </span>
//                   {application.contactEmail && (
//                     <span>
//                       <strong>Email:</strong> {application.contactEmail}
//                     </span>
//                   )}
//                   {application.products?.length > 0 && (
//                     <span>
//                       <strong>Products:</strong>{" "}
//                       {application.products.join(", ")}
//                     </span>
//                   )}
//                   <span>
//                     <strong>Submitted:</strong>{" "}
//                     {formatDate(application.createdAt)}
//                   </span>
//                   {application.booth && (
//                     <span className="ed-booth-info">
//                       <i className="fa fa-map-marker" style={{ color: "#f9488b" }} />
//                       <strong>Assigned Booth:</strong>{" "}
//                       {application.booth.boothNumber || application.booth}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Card Footer */}
//       <div className="ed-expo-card-footer">
//         {status === "approved" ? (
//           <button className="ed-btn-applied approved" disabled>
//             <i className="fa fa-check-circle" /> Approved
//           </button>
//         ) : status === "rejected" ? (
//           <button className="ed-btn-applied rejected" disabled>
//             <i className="fa fa-times-circle" /> Rejected
//           </button>
//         ) : status === "pending" ? (
//           <button className="ed-btn-applied pending" disabled>
//             <i className="fa fa-clock-o" /> Pending Review
//           </button>
//         ) : (
//           <button className="ed-btn-apply" onClick={() => onApply(expo)}>
//             <i className="fa fa-paper-plane" /> Apply Now
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }

// function FloorPlanLightbox({ expo, onClose, formatDate }) {
//   return (
//     <div className="ed-lightbox-overlay" onClick={onClose}>
//       <div className="ed-lightbox" onClick={(e) => e.stopPropagation()}>
//         <div className="ed-lightbox-header">
//           <div>
//             <span className="ed-lightbox-label">
//               <i className="fa fa-map" /> Floor Plan
//             </span>
//             <h3 className="ed-lightbox-title">{expo.title}</h3>
//             {expo.location && (
//               <span className="ed-lightbox-meta">
//                 <i className="fa fa-map-marker" /> {expo.location}
//                 {expo.startDate && (
//                   <>
//                     &nbsp;·&nbsp;
//                     <i className="fa fa-calendar" />{" "}
//                     {formatDate(expo.startDate)} – {formatDate(expo.endDate)}
//                   </>
//                 )}
//               </span>
//             )}
//           </div>
//           <div className="ed-lightbox-actions">
//             <a
//               href={`http://localhost:3000/uploads/${expo.floorPlanImage}`}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="ed-lightbox-open-btn"
//               title="Open full size"
//             >
//               <i className="fa fa-external-link" />
//             </a>
//             <button
//               className="ed-lightbox-close"
//               onClick={onClose}
//               title="Close"
//             >
//               <i className="fa fa-times" />
//             </button>
//           </div>
//         </div>

//         <div className="ed-lightbox-img-wrap">
//           <img
//             src={`http://localhost:3000/uploads/${expo.floorPlanImage}`}
//             alt={`${expo.title} floor plan`}
//             className="ed-lightbox-img"
//           />
//         </div>
//       </div>
//     </div>
//   );
// }

// function ApplyModal({
//   expo,
//   profile,
//   fieldErrors,
//   apiError,
//   submitLoading,
//   submitSuccess,
//   onClose,
//   onChange,
//   onSubmit,
//   formatDate,
//   FieldError,
// }) {
//   if (submitSuccess) {
//     return (
//       <div
//         className="ed-modal-overlay"
//         onClick={(e) => e.target === e.currentTarget && onClose()}
//       >
//         <div className="ed-modal">
//           <div className="ed-modal-header">
//             <div>
//               <div className="ed-modal-badge">
//                 <i className="fa fa-building" /> Exhibitor Application
//               </div>
//               <h2 className="ed-modal-title">Application Submitted!</h2>
//             </div>
//             <button className="ed-modal-close" onClick={onClose}>
//               <i className="fa fa-times" />
//             </button>
//           </div>

//           <div className="ed-modal-success">
//             <div className="ed-modal-success-icon">
//               <i className="fa fa-check" />
//             </div>
//             <h3>Request Sent to Admin</h3>
//             <p>
//               Your exhibitor profile has been submitted for{" "}
//               <strong>{expo?.title}</strong>. The admin will review your
//               application and approve or decline it shortly.
//             </p>
//             <div className="ed-modal-success-actions">
//               <button className="ed-btn-apply" onClick={onClose}>
//                 <i className="fa fa-th-large" /> Browse More Expos
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div
//       className="ed-modal-overlay"
//       onClick={(e) => e.target === e.currentTarget && onClose()}
//     >
//       <div className="ed-modal">
//         {/* Modal Header */}
//         <div className="ed-modal-header">
//           <div>
//             <div className="ed-modal-badge">
//               <i className="fa fa-building" /> Exhibitor Application
//             </div>
//             <h2 className="ed-modal-title">Apply for: {expo?.title}</h2>
//           </div>
//           <button className="ed-modal-close" onClick={onClose}>
//             <i className="fa fa-times" />
//           </button>
//         </div>

//         <div className="ed-modal-body">
//           {/* Expo Summary */}
//           <div className="ed-modal-expo-strip">
//             <div className="ed-modal-expo-icon">
//               <i className="fa fa-calendar" />
//             </div>
//             <div className="ed-modal-expo-info">
//               <strong>{expo?.title}</strong>
//               <span>
//                 {expo?.location && (
//                   <>
//                     <i className="fa fa-map-marker" /> {expo.location}
//                     &nbsp;·&nbsp;
//                   </>
//                 )}
//                 <i className="fa fa-calendar" /> {formatDate(expo?.startDate)}{" "}
//                 – {formatDate(expo?.endDate)}
//               </span>
//             </div>
//           </div>

//           <p className="ed-modal-intro">
//             Complete your exhibitor profile below. This information will be
//             visible to event organizers and attendees once approved.
//           </p>

//           {apiError && (
//             <div className="ed-api-error">
//               <i className="fa fa-exclamation-circle" /> {apiError}
//             </div>
//           )}

//           <form onSubmit={onSubmit} noValidate>
//             <div className="ed-form-grid">
//               {/* Company Name */}
//               <div
//                 className={`ed-form-group ed-span-2${
//                   fieldErrors.companyName ? " has-error" : ""
//                 }`}
//               >
//                 <label htmlFor="companyName">
//                   Company Name <span className="ed-required">*</span>
//                 </label>
//                 <div className="ed-input-wrap">
//                   <i className="fa fa-building" />
//                   <input
//                     id="companyName"
//                     name="companyName"
//                     type="text"
//                     placeholder="Acme Corporation"
//                     value={profile.companyName}
//                     onChange={onChange}
//                     disabled={submitLoading}
//                   />
//                 </div>
//                 <FieldError msg={fieldErrors.companyName} />
//               </div>

//               {/* Contact Email */}
//               <div
//                 className={`ed-form-group${
//                   fieldErrors.contactEmail ? " has-error" : ""
//                 }`}
//               >
//                 <label htmlFor="contactEmail">
//                   Contact Email <span className="ed-required">*</span>
//                 </label>
//                 <div className="ed-input-wrap">
//                   <i className="fa fa-envelope" />
//                   <input
//                     id="contactEmail"
//                     name="contactEmail"
//                     type="email"
//                     placeholder="contact@company.com"
//                     value={profile.contactEmail}
//                     onChange={onChange}
//                     disabled={submitLoading}
//                   />
//                 </div>
//                 <FieldError msg={fieldErrors.contactEmail} />
//               </div>

//               {/* Contact Phone */}
//               <div className="ed-form-group">
//                 <label htmlFor="contactPhone">Contact Phone</label>
//                 <div className="ed-input-wrap">
//                   <i className="fa fa-phone" />
//                   <input
//                     id="contactPhone"
//                     name="contactPhone"
//                     type="tel"
//                     placeholder="+1 (555) 000-0000"
//                     value={profile.contactPhone}
//                     onChange={onChange}
//                     disabled={submitLoading}
//                   />
//                 </div>
//               </div>

//               {/* Logo URL */}
//               <div className="ed-form-group">
//                 <label htmlFor="logo">
//                   Logo URL{" "}
//                   <span className="ed-optional">(optional)</span>
//                 </label>
//                 <div className="ed-input-wrap">
//                   <i className="fa fa-image" />
//                   <input
//                     id="logo"
//                     name="logo"
//                     type="url"
//                     placeholder="https://yourcompany.com/logo.png"
//                     value={profile.logo}
//                     onChange={onChange}
//                     disabled={submitLoading}
//                   />
//                 </div>
//               </div>

//               {/* Products */}
//               <div className="ed-form-group ed-span-2">
//                 <label htmlFor="products">
//                   Products / Services{" "}
//                   <span className="ed-optional">(comma-separated)</span>
//                 </label>
//                 <div className="ed-input-wrap">
//                   <i className="fa fa-tag" />
//                   <input
//                     id="products"
//                     name="products"
//                     type="text"
//                     placeholder="Product A, Service B, Solution C"
//                     value={profile.products}
//                     onChange={onChange}
//                     disabled={submitLoading}
//                   />
//                 </div>
//               </div>

//               {/* Description */}
//               <div
//                 className={`ed-form-group ed-span-2${
//                   fieldErrors.description ? " has-error" : ""
//                 }`}
//               >
//                 <label htmlFor="description">
//                   Company Description <span className="ed-required">*</span>
//                 </label>
//                 <div className="ed-input-wrap ed-textarea-wrap">
//                   <i className="fa fa-align-left" />
//                   <textarea
//                     id="description"
//                     name="description"
//                     placeholder="Tell attendees about your company, what you offer, and why they should visit your booth…"
//                     rows={4}
//                     value={profile.description}
//                     onChange={onChange}
//                     disabled={submitLoading}
//                   />
//                 </div>
//                 <FieldError msg={fieldErrors.description} />
//               </div>
//             </div>

//             <div className="ed-modal-note">
//               <i className="fa fa-info-circle" />
//               Your application will be sent to the admin for review. You'll be
//               notified once it's approved.
//             </div>

//             <div className="ed-modal-actions">
//               <button
//                 type="button"
//                 className="ed-btn-cancel"
//                 onClick={onClose}
//                 disabled={submitLoading}
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="ed-btn-apply"
//                 disabled={submitLoading}
//               >
//                 {submitLoading ? (
//                   <>
//                     <i className="fa fa-spinner fa-spin" /> Submitting…
//                   </>
//                 ) : (
//                   <>
//                     <i className="fa fa-paper-plane" /> Submit Application
//                   </>
//                 )}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ExhibitorDashboard;