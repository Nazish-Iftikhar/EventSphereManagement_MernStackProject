/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./assets/MyBooth.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ========== HELPERS ==========
function getUser() {
  try {
    const localUser = localStorage.getItem("user");
    if (localUser) return JSON.parse(localUser);
    const sessionUser = sessionStorage.getItem("user");
    if (sessionUser) return JSON.parse(sessionUser);
    return null;
  } catch { return null; }
}

function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
}

const getUserId = (userObj) => {
  if (!userObj) return null;
  return userObj._id || userObj.id || null;
};

function formatDate(d) {
  return d
    ? new Date(d).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
}

function MyBooth() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [boothInfo, setBoothInfo] = useState(null);
  const [expoInfo, setExpoInfo] = useState(null);
  const [application, setApplication] = useState(null);

  // ========== CHECK AUTHENTICATION ==========
  useEffect(() => {
    const checkAuth = () => {
      const currentUser = getUser();
      const token = getToken();
      
      if (!currentUser || !token) {
        navigate("/login");
        return false;
      }
      
      if (currentUser.role !== "exhibitor") {
        navigate("/");
        return false;
      }
      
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

  // ========== FETCH BOOTH INFORMATION ==========
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const fetchBoothInfo = async () => {
      setLoading(true);
      setError("");

      const userId = getUserId(user);
      console.log("Fetching booth info for user:", userId);

      try {
        // First, get all applications for this user
        const appsResponse = await axios.get(`${API_BASE}/exhibitor/list`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });

        console.log("Applications response:", appsResponse.data);

        const allApps = appsResponse.data.data || appsResponse.data || [];
        const allList = Array.isArray(allApps) ? allApps : [];
        
        // Find the approved application that has a booth assigned
        const approvedWithBooth = allList.find(app => {
          const appUserId = app.user?._id || app.user;
          const hasBooth = app.booth && (app.booth._id || app.booth);
          return appUserId?.toString() === userId?.toString() && 
                 app.approved === true && 
                 hasBooth;
        });

        console.log("Found application with booth:", approvedWithBooth);

        if (!approvedWithBooth) {
          setError("No booth assigned yet. Once your application is approved and a booth is assigned, it will appear here.");
          setLoading(false);
          return;
        }

        setApplication(approvedWithBooth);

        // Get booth ID - could be object or string
        const boothId = approvedWithBooth.booth._id || approvedWithBooth.booth;
        console.log("Booth ID:", boothId);

        // Fetch booth details - using the list endpoint with filter
        const boothResponse = await axios.get(`${API_BASE}/booth/list`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });

        console.log("Booths response:", boothResponse.data);

        const allBooths = boothResponse.data.data || boothResponse.data || [];
        const boothList = Array.isArray(allBooths) ? allBooths : [];
        
        // Find the specific booth by ID
        const booth = boothList.find(b => 
          (b._id?.toString() === boothId?.toString())
        );

        console.log("Found booth:", booth);
        setBoothInfo(booth || approvedWithBooth.booth); // Fallback to the booth object from application

        // Fetch expo details
        const expoId = approvedWithBooth.expo._id || approvedWithBooth.expo;
        console.log("Expo ID:", expoId);

        // Fetch expo details - using the list endpoint with filter
        const expoResponse = await axios.get(`${API_BASE}/expo/list`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });

        console.log("Expos response:", expoResponse.data);

        const allExpos = expoResponse.data.data || expoResponse.data || [];
        const expoList = Array.isArray(allExpos) ? allExpos : [];
        
        // Find the specific expo by ID
        const expo = expoList.find(e => 
          (e._id?.toString() === expoId?.toString())
        );

        console.log("Found expo:", expo);
        setExpoInfo(expo || approvedWithBooth.expo); // Fallback to the expo object from application

      } catch (err) {
        console.error("Error fetching booth info:", err);
        console.error("Error response:", err.response?.data);
        setError("Failed to load booth information. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchBoothInfo();
  }, [isAuthenticated, user]);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login");
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="mb-page">
        <div className="mb-loading">
          <i className="fa fa-spinner fa-spin" />
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-page">
      {/* Hero Section */}
      <div className="mb-hero">
        <div className="mb-hero-blobs">
          <div className="mb-blob-1" />
          <div className="mb-blob-2" />
        </div>
        <div className="mb-hero-inner">
          <nav className="mb-crumb">
            <Link to="/exhibitor-dashboard">Dashboard</Link>
            <i className="fa fa-chevron-right" />
            <span>My Booth</span>
          </nav>
          <h1>My Booth</h1>
          <p>View your assigned booth details and information</p>
        </div>
      </div>

      <div className="mb-container">
        {/* Sidebar */}
        <aside className="mb-sidebar">
          <div className="mb-sidebar-logo">
            <div className="mb-logo-icon">
              <i className="fa fa-ticket" />
            </div>
            <span>ExpoHub</span>
          </div>

          <nav className="mb-nav">
            <Link to="/dashboard" className="mb-nav-item">
              <i className="fa fa-th-large" />
              <span>Browse Expos</span>
            </Link>

            <Link to="/my-applications" className="mb-nav-item">
              <i className="fa fa-file-text-o" />
              <span>My Applications</span>
            </Link>

            <Link to="/exhibitor/profile" className="mb-nav-item">
              <i className="fa fa-building" />
              <span>My Profile</span>
            </Link>

            <Link to="/my-booth" className="mb-nav-item active">
              <i className="fa fa-map-marker" />
              <span>My Booth</span>
            </Link>
          </nav>

          <div className="mb-sidebar-footer">
            <div className="mb-user-pill">
              <div className="mb-avatar">
                {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "E"}
              </div>
              <div className="mb-user-info">
                <span className="mb-user-name">{user?.name || user?.email || "Exhibitor"}</span>
                <span className="mb-user-role">Exhibitor</span>
              </div>
            </div>
            <button className="mb-logout" onClick={handleLogout}>
              <i className="fa fa-sign-out" />
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="mb-main">
          {loading ? (
            <div className="mb-loading-state">
              <i className="fa fa-spinner fa-spin" />
              <p>Loading your booth information...</p>
            </div>
          ) : error ? (
            <div className="mb-empty-state">
              <div className="mb-empty-icon">
                <i className="fa fa-map-marker" />
              </div>
              <h3>No Booth Assigned Yet</h3>
              <p>{error}</p>
              <Link to="/exhibitor-dashboard" className="mb-primary-btn">
                <i className="fa fa-search" /> Browse Expos
              </Link>
            </div>
          ) : (
            <>
              {/* Booth Header */}
              <div className="mb-booth-header">
                <div className="mb-booth-badge">
                  <i className="fa fa-check-circle" /> Active Booth
                </div>
                <h2>Your Booth at {expoInfo?.title || application?.expo?.title || "Expo"}</h2>
              </div>

              {/* Booth Card */}
              <div className="mb-booth-card">
                <div className="mb-booth-number">
                  <span className="mb-number-label">Booth Number</span>
                  <span className="mb-number-value">
                    {boothInfo?.boothNumber || application?.booth?.boothNumber || "TBD"}
                  </span>
                </div>

                <div className="mb-booth-details">
                  <div className="mb-detail-item">
                    <i className="fa fa-arrows-alt" />
                    <div>
                      <span className="mb-detail-label">Size</span>
                      <span className="mb-detail-value">
                        {boothInfo?.size || application?.booth?.size || "Standard (10x10)"}
                      </span>
                    </div>
                  </div>

                  <div className="mb-detail-item">
                    <i className="fa fa-location-arrow" />
                    <div>
                      <span className="mb-detail-label">Location</span>
                      <span className="mb-detail-value">
                        {boothInfo?.location || application?.booth?.location || "Main Hall"}
                      </span>
                    </div>
                  </div>

                  <div className="mb-detail-item">
                    <i className="fa fa-calendar" />
                    <div>
                      <span className="mb-detail-label">Event Dates</span>
                      <span className="mb-detail-value">
                        {expoInfo?.startDate && expoInfo?.endDate
                          ? `${formatDate(expoInfo.startDate)} - ${formatDate(expoInfo.endDate)}`
                          : application?.expo?.startDate && application?.expo?.endDate
                          ? `${formatDate(application.expo.startDate)} - ${formatDate(application.expo.endDate)}`
                          : "TBD"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Info */}
              <div className="mb-company-card">
                <h3>
                  <i className="fa fa-building" />
                  Your Company Information
                </h3>
                <div className="mb-company-info">
                  <div className="mb-company-row">
                    <span className="mb-company-label">Company Name</span>
                    <span className="mb-company-value">{application?.companyName}</span>
                  </div>
                  <div className="mb-company-row">
                    <span className="mb-company-label">Contact Email</span>
                    <span className="mb-company-value">{application?.contactEmail}</span>
                  </div>
                  {application?.contactPhone && (
                    <div className="mb-company-row">
                      <span className="mb-company-label">Contact Phone</span>
                      <span className="mb-company-value">{application?.contactPhone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Products/Services */}
              {application?.products?.length > 0 && (
                <div className="mb-products-card">
                  <h3>
                    <i className="fa fa-tag" />
                    Products & Services
                  </h3>
                  <div className="mb-products-list">
                    {application.products.map((product, index) => (
                      <span key={index} className="mb-product-tag">
                        {product}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Company Description */}
              {application?.description && (
                <div className="mb-description-card">
                  <h3>
                    <i className="fa fa-align-left" />
                    About Your Company
                  </h3>
                  <p>{application.description}</p>
                </div>
              )}

              {/* Floor Plan Preview */}
              {(expoInfo?.floorPlanImage || application?.expo?.floorPlanImage) && (
                <div className="mb-floorplan-card">
                  <h3>
                    <i className="fa fa-map" />
                    Expo Floor Plan
                  </h3>
                  <div className="mb-floorplan-preview" style={{ position: 'relative' }}>
                    <img
                      src={`http://localhost:3000/uploads/${expoInfo?.floorPlanImage || application?.expo?.floorPlanImage}`}
                      alt="Floor Plan"
                      style={{ width: '100%', height: 'auto' }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                      }}
                    />
                    <div className="mb-booth-marker" style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      background: 'rgba(249,72,139,0.9)',
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: '30px',
                      fontSize: '14px',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}>
                      <i className="fa fa-map-marker" />
                      <span>Your Booth</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Preparation Checklist */}
              <div className="mb-checklist-card">
                <h3>
                  <i className="fa fa-check-square-o" />
                  Booth Preparation Checklist
                </h3>
                <div className="mb-checklist">
                  <div className="mb-checklist-item completed">
                    <i className="fa fa-check-circle" />
                    <span>Booth assigned and confirmed</span>
                  </div>
                  <div className="mb-checklist-item pending">
                    <i className="fa fa-circle-o" />
                    <span>Review exhibitor guidelines</span>
                  </div>
                  <div className="mb-checklist-item pending">
                    <i className="fa fa-circle-o" />
                    <span>Submit booth setup preferences</span>
                  </div>
                  <div className="mb-checklist-item pending">
                    <i className="fa fa-circle-o" />
                    <span>Order additional equipment (if needed)</span>
                  </div>
                  <div className="mb-checklist-item pending">
                    <i className="fa fa-circle-o" />
                    <span>Schedule delivery times</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default MyBooth;