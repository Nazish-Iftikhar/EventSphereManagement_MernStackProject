import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";
import emailjs from '@emailjs/browser';
import "./assets/expos.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const Expos = () => {
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [userRegistrations, setUserRegistrations] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showTicketSelection, setShowTicketSelection] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [registeredExpo, setRegisteredExpo] = useState(null);

  const ticketPrices = {
    standard: { name: "Standard Pass", price: 149, description: "Full Day Conference Access" },
    vip: { name: "VIP Pass", price: 299, description: "Full Event Access with Premium Benefits" },
    group: { name: "Group Pass", price: 99, description: "Per Person (Min. 5 People)" }
  };

  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [exhibitorCount, setExhibitorCount] = useState(0);
  const [attendeeCount, setAttendeeCount] = useState(0);
  const [totalRegistrations, setTotalRegistrations] = useState(0);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [showExhibitorModal, setShowExhibitorModal] = useState(false);
  const [selectedExpoForExhibitor, setSelectedExpoForExhibitor] = useState(null);
  const [exhibitorProfile, setExhibitorProfile] = useState({
    companyName: "",
    description: "",
    contactEmail: "",
    contactPhone: "",
    products: "",
    logo: "",
  });
  const [exhibitorSubmitLoading, setExhibitorSubmitLoading] = useState(false);
  const [exhibitorSubmitSuccess, setExhibitorSubmitSuccess] = useState(false);
  const [exhibitorApiError, setExhibitorApiError] = useState("");
  const [exhibitorFieldErrors, setExhibitorFieldErrors] = useState({});
  const [myApplications, setMyApplications] = useState([]);
  const [LoadingApps, setLoadingApps] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const EMAILJS_CONFIG = {
    PUBLIC_KEY: "sAW1YRM42hHkhm1MM",
    SERVICE_ID: "service_t7joda9",
    TEMPLATE_ID: "template_9efb6ic",
  };

  useEffect(() => {
    emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
  }, []);

  const getUserFromStorage = () => {
    try {
      const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
      if (!userStr) return null;
      const user = JSON.parse(userStr);
      if (!user._id && user.id) user._id = user.id;
      return user;
    } catch (error) {
      console.error("Error parsing user from storage:", error);
      return null;
    }
  };

  const getToken = () => {
    return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
  };

  useEffect(() => {
    const checkAuth = () => {
      const currentUser = getUserFromStorage();
      const token = getToken();
      if (currentUser && token) {
        setUser(currentUser);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    };
    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const getUserId = () => {
    if (!user) return null;
    return user._id || user.id || user.userId;
  };

  const userId = getUserId();

  const fetchMyApplications = async () => {
    if (!user || user.role !== "exhibitor") return;
    const token = getToken();
    if (!token) return;

    setLoadingApps(true);
    try {
      const response = await axios.get(`${API_BASE}/exhibitor/list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const all = response.data.data || response.data || [];
      const allList = Array.isArray(all) ? all : [];
      const mine = allList.filter((application) => {
        const appUser = application.user;
        if (!appUser) return false;
        let appUserId = null;
        if (typeof appUser === 'object') appUserId = appUser._id || appUser.id;
        else if (typeof appUser === 'string') appUserId = appUser;
        return appUserId?.toString() === userId?.toString();
      });
      setMyApplications(mine);
    } catch (error) {
      console.error("Error fetching applications:", error);
      setMyApplications([]);
    } finally {
      setLoadingApps(false);
    }
  };

  const generateTicketId = (ticketType) => {
    const prefix = ticketType === 'vip' ? 'VIP' : ticketType === 'group' ? 'GRP' : 'STD';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}-${timestamp}-${random}`;
  };

  const sendConfirmationEmail = async (userData, expoData, ticketId, ticketType) => {
    try {
      const ticketInfo = ticketPrices[ticketType];
      const templateParams = {
        to_name: userData.name || "Valued Attendee",
        email: userData.email,
        expo_title: expoData.title,
        expo_date: formatFullDate(expoData.startDate),
        expo_location: expoData.location || "TBD",
        ticket_id: ticketId,
        ticket_type: ticketInfo.name,
        ticket_price: `$${ticketInfo.price}`,
        registration_date: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      };
      await emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, templateParams);
      return true;
    } catch (error) {
      console.error("Error sending email:", error);
      return false;
    }
  };

  const hasAppliedForExpo = (expoId) => {
    if (!myApplications.length || !expoId) return false;
    return myApplications.some((app) => {
      const appExpoId = app.expo?._id || app.expo;
      return appExpoId?.toString() === expoId?.toString();
    });
  };

  const getApplicationStatus = (expoId) => {
    const app = myApplications.find((app) => {
      const appExpoId = app.expo?._id || app.expo;
      return appExpoId?.toString() === expoId?.toString();
    });
    if (!app) return null;
    if (app.approved === true) return "approved";
    if (app.approved === false) return "rejected";
    return "pending";
  };

  const handleBecomeExhibitor = () => {
    if (!user) {
      alert("Please login first to become an exhibitor");
      navigate("/login");
      return;
    }
    if (user.role === "exhibitor") {
      alert("You are already registered as an exhibitor!");
      return;
    }
    alert("To become an exhibitor, you need to register as an exhibitor first");
    navigate("/signup?role=exhibitor");
  };

  const handleExhibitorApplyClick = (expo) => {
    if (!user) {
      alert("Please login first to apply as an exhibitor");
      navigate("/login");
      return;
    }
    if (user.role !== "exhibitor") {
      alert("Only exhibitors can apply for expos. Please register as an exhibitor first.");
      navigate("/signup?role=exhibitor");
      return;
    }
    if (hasAppliedForExpo(expo._id)) {
      const status = getApplicationStatus(expo._id);
      if (status === "approved") alert("Your application has been approved!");
      else if (status === "rejected") alert("Your application was rejected.");
      else alert("Your application is pending review.");
      return;
    }
    setSelectedExpoForExhibitor(expo);
    setExhibitorProfile({
      companyName: "",
      description: "",
      contactEmail: user?.email || "",
      contactPhone: "",
      products: "",
      logo: "",
    });
    setExhibitorSubmitSuccess(false);
    setExhibitorApiError("");
    setExhibitorFieldErrors({});
    setShowExhibitorModal(true);
  };

  const validateExhibitorProfile = (formData) => {
    const errors = {};
    if (!formData.companyName.trim()) errors.companyName = "Company name is required.";
    if (!formData.contactEmail.trim()) errors.contactEmail = "Contact email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.contactEmail)) errors.contactEmail = "Enter a valid email.";
    if (!formData.description.trim()) errors.description = "A short description is required.";
    return errors;
  };

  const handleExhibitorProfileChange = (e) => {
    const { name, value } = e.target;
    setExhibitorProfile((prev) => ({ ...prev, [name]: value }));
    if (exhibitorFieldErrors[name]) setExhibitorFieldErrors((prev) => ({ ...prev, [name]: "" }));
    if (exhibitorApiError) setExhibitorApiError("");
  };

  const handleExhibitorApply = async (e) => {
    e.preventDefault();
    const errors = validateExhibitorProfile(exhibitorProfile);
    if (Object.keys(errors).length) {
      setExhibitorFieldErrors(errors);
      return;
    }
    if (!userId) {
      setExhibitorApiError("User not authenticated. Please log in again.");
      return;
    }
    setExhibitorSubmitLoading(true);
    setExhibitorApiError("");
    try {
      const applicationData = {
        user: userId,
        applicantName: user.name || user.email,
        expo: selectedExpoForExhibitor._id,
        companyName: exhibitorProfile.companyName.trim(),
        description: exhibitorProfile.description.trim(),
        contactEmail: exhibitorProfile.contactEmail.trim(),
        contactPhone: exhibitorProfile.contactPhone.trim(),
        logo: exhibitorProfile.logo.trim(),
        products: exhibitorProfile.products.split(",").map((s) => s.trim()).filter(Boolean),
        approved: null,
      };
      await axios.post(`${API_BASE}/exhibitor/add`, applicationData, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setExhibitorSubmitSuccess(true);
      await fetchMyApplications();
    } catch (err) {
      console.error("Error submitting application:", err);
      setExhibitorApiError(err.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setExhibitorSubmitLoading(false);
    }
  };

  const closeExhibitorModal = () => {
    setShowExhibitorModal(false);
    setSelectedExpoForExhibitor(null);
    setExhibitorSubmitSuccess(false);
    setExhibitorApiError("");
    setExhibitorFieldErrors({});
  };

  const fetchExpos = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:3000/api/expo/list");
      setExpos(response.data.data || []);
      setError("");
    } catch (error) {
      console.error("Error fetching expos:", error);
      setError("Failed to load expos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRegistrations = async () => {
    const currentUserId = getUserId();
    if (!currentUserId) return;
    try {
      const response = await axios.get(`http://localhost:3000/api/registration/user/${currentUserId}`);
      setUserRegistrations(response.data.data || []);
    } catch (error) {
      console.error("Error fetching user registrations:", error);
      setUserRegistrations([]);
    }
  };

  const fetchCounts = async () => {
    try {
      const usersRes = await axios.get("http://localhost:3000/api/user/list");
      const allUsers = usersRes.data.data || usersRes.data || [];
      const exhibitors = allUsers.filter(user => user.role === "exhibitor");
      const attendees = allUsers.filter(user => user.role === "attendee");
      setExhibitorCount(exhibitors.length);
      setAttendeeCount(attendees.length);
      const registrationsRes = await axios.get("http://localhost:3000/api/registration/list");
      const registrations = registrationsRes.data.data || registrationsRes.data || [];
      setTotalRegistrations(registrations.length);
    } catch (error) {
      console.error("Error fetching counts:", error);
    }
  };

  useEffect(() => {
    fetchExpos();
    fetchCounts();
  }, []);

  useEffect(() => {
    if (userId) {
      fetchUserRegistrations();
      if (user?.role === "exhibitor") fetchMyApplications();
    }
  }, [userId, user?.role]);

  const isUserRegistered = (expoId) => {
    return userRegistrations.some((reg) => {
      if (reg.expo?._id === expoId) return true;
      if (reg.expo === expoId) return true;
      if (reg.expoId === expoId) return true;
      return false;
    });
  };

  const handleRegisterClick = (expo) => {
    if (!user) {
      alert("Please login first");
      navigate("/login");
      return;
    }
    const currentUserId = getUserId();
    if (!currentUserId) {
      alert("User ID not found. Please login again.");
      return;
    }
    if (user.role === "attendee" && isUserRegistered(expo._id)) {
      alert("You have already registered for this expo!");
      return;
    }
    setSelectedExpo(expo);
    setSelectedTicket(null);
    setShowTicketSelection(true);
    setShowForm(false);
    setError("");
    setSuccessMessage("");
  };

  const handleTicketSelect = (ticketType) => {
    setSelectedTicket(ticketType);
    setShowTicketSelection(false);
    setShowForm(true);
  };

  const handleFeedbackClick = (expoId) => {
    if (!user) {
      alert("Please login first to provide feedback");
      navigate("/login");
      return;
    }
    if (user.role === "attendee") {
      if (!isUserRegistered(expoId)) {
        alert("You can only provide feedback for expos you have registered for.");
        return;
      }
    }
    if (user.role === "exhibitor") {
      const status = getApplicationStatus(expoId);
      if (status !== "approved") {
        alert("You can only provide feedback for expos where your application has been approved.");
        return;
      }
    }
    navigate(`/feedback/${expoId}`);
  };

  const submitRegistration = async () => {
    const currentUserId = getUserId();
    if (!user) {
      setError("User not found. Please login again.");
      return;
    }
    if (!currentUserId) {
      setError("User ID not found in storage. Please login again.");
      return;
    }
    if (!selectedExpo || !selectedExpo._id) {
      setError("No expo selected.");
      return;
    }
    if (!selectedTicket) {
      setError("Please select a ticket type.");
      return;
    }
    if (user.role !== "attendee") {
      setError("Only attendees can register for expos.");
      return;
    }
    if (isUserRegistered(selectedExpo._id)) {
      setError("You have already registered for this expo!");
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    const ticketId = generateTicketId(selectedTicket);
    const ticketInfo = ticketPrices[selectedTicket];

    const registrationData = {
      attendee: currentUserId,
      expo: selectedExpo._id,
      ticketId: ticketId,
      ticketType: selectedTicket,
      ticketPrice: ticketInfo.price,
      ticketName: ticketInfo.name,
    };

    try {
      const response = await axios.post("http://localhost:3000/api/registration/add", registrationData);
      if (response.data.data) {
        setUserRegistrations([...userRegistrations, response.data.data]);
        setTotalRegistrations(prev => prev + 1);
        setRegisteredExpo({
          ...selectedExpo,
          ticketId: ticketId,
          ticketType: selectedTicket,
          ticketName: ticketInfo.name,
          ticketPrice: ticketInfo.price
        });
        sendConfirmationEmail(user, selectedExpo, ticketId, selectedTicket);
        setShowForm(false);
        setSelectedExpo(null);
        setSelectedTicket(null);
        setShowConfirmation(true);
        setSuccessMessage(`Registration successful! Your ticket ID: ${ticketId}`);
      }
    } catch (error) {
      console.error("Registration Error:", error);
      if (error.response) setError(error.response.data.message || "Registration failed");
      else if (error.request) setError("Server not responding. Please try again later.");
      else setError("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getButtonConfig = (expo) => {
    if (!user) {
      return {
        text: "Login to Continue",
        action: () => { alert("Please login first"); navigate("/login"); },
        disabled: false,
        className: "btn-primary",
        icon: "fa-sign-in",
      };
    }
    if (user.role === "attendee") {
      if (isUserRegistered(expo._id)) {
        return { text: "Already Registered", action: null, disabled: true, className: "btn-success", icon: "fa-check" };
      }
      return { text: "Register For Expo", action: () => handleRegisterClick(expo), disabled: false, className: "btn-primary", icon: "fa-ticket" };
    }
    if (user.role === "exhibitor") {
      const hasApplied = hasAppliedForExpo(expo._id);
      const status = getApplicationStatus(expo._id);
      if (hasApplied) {
        if (status === "approved") return { text: "Approved", action: null, disabled: true, className: "btn-success", icon: "fa-check-circle" };
        if (status === "rejected") return { text: "Rejected", action: null, disabled: true, className: "btn-danger", icon: "fa-times-circle" };
        return { text: "Pending Review", action: null, disabled: true, className: "btn-warning", icon: "fa-clock-o" };
      }
      return { text: "Apply Now", action: () => handleExhibitorApplyClick(expo), disabled: false, className: "btn-warning", icon: "fa-pencil-square-o" };
    }
    return { text: "View Details", action: () => handleRegisterClick(expo), disabled: false, className: "btn-secondary", icon: "fa-info-circle" };
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const formatFullDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  };

  const filteredExpos = expos.filter((expo) => {
    if (searchTerm && !expo.title.toLowerCase().includes(searchTerm.toLowerCase()) && !expo.description?.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    const now = new Date();
    const startDate = expo.startDate ? new Date(expo.startDate) : null;
    const endDate = expo.endDate ? new Date(expo.endDate) : null;
    switch (activeFilter) {
      case "upcoming": return startDate && startDate > now;
      case "ongoing": return startDate && endDate && startDate <= now && endDate >= now;
      case "past": return endDate && endDate < now;
      default: return true;
    }
  });

  const activeExposCount = expos.filter(expo => {
    const now = new Date();
    const endDate = expo.endDate ? new Date(expo.endDate) : null;
    return endDate && endDate >= now;
  }).length;

  const closeConfirmationModal = () => {
    setShowConfirmation(false);
    setRegisteredExpo(null);
  };

  const FieldError = ({ msg }) => {
    return msg ? (
      <span className="field-error">
        <i className="fa fa-exclamation-circle" /> {msg}
      </span>
    ) : null;
  };

  return (
    <>
      {/* Breadcrumb Section */}
      <section className="expo-breadcrumb">
        <div className="container">
          <div className="breadcrumb-content">
            <span className="breadcrumb-badge">Discover Extraordinary</span>
            <h2>Expos & Events</h2>
            <div className="breadcrumb-nav">
              <Link to="/">Home</Link>
              <span>Expos</span>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="expo-hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="expo-hero-text">
                <span className="hero-subtitle">Join Industry Leaders</span>
                <h1>Premier Business Expos & Networking Events</h1>
                <p className="hero-description">
                  Connect with innovators, showcase your brand, and unlock new opportunities 
                  at world-class business expos designed to accelerate your growth.
                </p>
                <div className="hero-stats">
                  <div className="hero-stat-item">
                    <span className="stat-number">{expos.length}+</span>
                    <span className="stat-label">Total Expos</span>
                  </div>
                  <div className="hero-stat-item">
                    <span className="stat-number">{activeExposCount}+</span>
                    <span className="stat-label">Active Events</span>
                  </div>
                  <div className="hero-stat-item">
                    <span className="stat-number">{attendeeCount.toLocaleString()}+</span>
                    <span className="stat-label">Attendees</span>
                  </div>
                </div>
                <div className="hero-buttons">
                  <a href="#expos-grid" className="primary-btn">Explore Expos</a>
                  <button onClick={handleBecomeExhibitor} className="secondary-btn">Become Exhibitor</button>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-image-wrapper">
                <div className="hero-main-image">
                  <img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80" alt="Business Expo" />
                </div>
                <div className="hero-card hero-card-1">
                  <i className="fa fa-users"></i>
                  <div><strong>Networking</strong><span>Connect with leaders</span></div>
                </div>
                <div className="hero-card hero-card-2">
                  <i className="fa fa-lightbulb-o"></i>
                  <div><strong>Innovation</strong><span>Latest trends</span></div>
                </div>
                <div className="hero-card hero-card-3">
                  <i className="fa fa-handshake-o"></i>
                  <div><strong>Partnerships</strong><span>Grow business</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-shape"></div>
      </section>

      {/* Stats Section */}
      <section className="expo-stats-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-3 col-md-6 col-sm-6">
              <div className="expo-stat-item">
                <div className="stat-icon">🏢</div>
                <h2>{exhibitorCount.toLocaleString()}+</h2>
                <p>Exhibitors</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-6">
              <div className="expo-stat-item">
                <div className="stat-icon">👥</div>
                <h2>{attendeeCount.toLocaleString()}+</h2>
                <p>Attendees</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-6">
              <div className="expo-stat-item">
                <div className="stat-icon">📝</div>
                <h2>{totalRegistrations.toLocaleString()}+</h2>
                <p>Registrations</p>
              </div>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-6">
              <div className="expo-stat-item">
                <div className="stat-icon">📊</div>
                <h2>{expos.length}+</h2>
                <p>Total Expos</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="expo-filter-section" id="expos-grid">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Featured Expos</h2>
                <p>Discover our upcoming and featured business expos</p>
              </div>
              <div className="filter-controls">
                <ul>
                  <li className={activeFilter === "all" ? "active" : ""} onClick={() => setActiveFilter("all")}>All Expos</li>
                  <li className={activeFilter === "upcoming" ? "active" : ""} onClick={() => setActiveFilter("upcoming")}>Upcoming</li>
                  <li className={activeFilter === "ongoing" ? "active" : ""} onClick={() => setActiveFilter("ongoing")}>Ongoing</li>
                  <li className={activeFilter === "past" ? "active" : ""} onClick={() => setActiveFilter("past")}>Past Events</li>
                </ul>
              </div>
              <div className="expo-search">
                <input type="text" placeholder="Search expos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <button type="button"><i className="fa fa-search" /></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Error/Success Messages */}
      {error && <div className="container mt-3"><div className="alert alert-danger">{error}</div></div>}
      {successMessage && <div className="container mt-3"><div className="alert alert-success">{successMessage}</div></div>}

      {/* Expos Grid */}
      <section className="expos-grid-section spad">
        <div className="container">
          {loading ? (
            <div className="row">
              <div className="col-lg-12">
                <div className="loading-container">
                  <div className="spinner">⏳</div>
                  <p>Loading amazing expos for you...</p>
                </div>
              </div>
            </div>
          ) : filteredExpos.length === 0 ? (
            <div className="row">
              <div className="col-lg-12">
                <div className="empty-state">
                  <h3>No expos available</h3>
                  <p>Check back later for upcoming business expos and events</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="row">
              {filteredExpos.map((expo) => {
                const buttonConfig = getButtonConfig(expo);
                return (
                  <div className="col-lg-4 col-md-6" key={expo._id}>
                    <div className="expo-item">
                      <div className="ei-pic">
                        <img src={expo.floorPlanImage ? `http://localhost:3000/uploads/${expo.floorPlanImage}` : "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"} alt={expo.title} />
                        <div className="expo-badge">Featured</div>
                        <div className="expo-date-tag">
                          <span className="date-day">{formatDate(expo.startDate).split(" ")[1]}</span>
                          <span className="date-month">{formatDate(expo.startDate).split(" ")[0]}</span>
                        </div>
                      </div>
                      <div className="ei-text">
                        <h4><Link to={`/expo/${expo._id}`}>{expo.title}</Link></h4>
                        <ul>
                          <li><i className="fa fa-map-marker" />{expo.location || "TBD"}</li>
                          <li><i className="fa fa-tag" />{expo.theme || "General Business"}</li>
                          <li><i className="fa fa-calendar" />{formatDate(expo.startDate)} - {formatDate(expo.endDate)}</li>
                        </ul>
                        <p className="expo-description">{expo.description}</p>
                        <div className="d-flex gap-2 mb-3">
                          <button className={`btn ${buttonConfig.className} flex-fill`} onClick={buttonConfig.action} disabled={buttonConfig.disabled || isSubmitting}>
                            <i className={`fa ${buttonConfig.icon} me-2`}></i>{buttonConfig.text}
                          </button>
                          <button className="btn btn-outline-primary flex-fill" onClick={() => handleFeedbackClick(expo._id)}>
                            <i className="fa fa-comment me-2"></i>Feedback
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="callto-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="callto-text">
                <h2>Want to exhibit at our expos?</h2>
                <p>Join hundreds of businesses showcasing their innovations</p>
                <button onClick={handleBecomeExhibitor} className="primary-btn">Become an Exhibitor</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newslatter-section">
        <div className="container">
          <div className="newslatter-inner">
            <div className="ni-text">
              <h3>Subscribe Newsletter</h3>
              <p>Subscribe to our newsletter and don't miss any expo updates</p>
            </div>
            <form className="ni-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email" required />
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </div>
      </section>

      {/* Professional Ticket Selection Modal */}
      {showTicketSelection && selectedExpo && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.7)", zIndex: 9999, backdropFilter: "blur(5px)" }} onClick={() => { if (!isSubmitting) { setShowTicketSelection(false); setSelectedExpo(null); } }}>
          <div className="modal-dialog modal-xl" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content ticket-selection-modal">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title"><i className="fa fa-ticket me-2 text-primary"></i>Select Your Ticket for <span className="text-primary">{selectedExpo.title}</span></h5>
                <button type="button" className="btn-close" onClick={() => { if (!isSubmitting) { setShowTicketSelection(false); setSelectedExpo(null); } }} disabled={isSubmitting}></button>
              </div>
              <div className="modal-body">
                <p className="text-muted text-center mb-4">Choose the perfect pass for your event experience</p>
                <div className="row g-4">
                  {/* Standard Pass */}
                  <div className="col-lg-4">
                    <div className="ticket-card-modern" onClick={() => handleTicketSelect('standard')}>
                      <div className="ticket-header">
                        <div className="ticket-icon"><i className="fa fa-ticket"></i></div>
                        <h3>Standard Pass</h3>
                      </div>
                      <div className="ticket-price"><span className="currency">$</span><span className="amount">149</span></div>
                      <div className="ticket-features">
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Full Day Conference Access</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Coffee-break & Refreshments</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Lunch & Networking Session</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Keynote Presentations</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Event Materials & Swag Bag</span></div>
                      </div>
                      <button className="btn-select-ticket btn-primary">Select Ticket <i className="fa fa-arrow-right ms-2"></i></button>
                    </div>
                  </div>

                  {/* VIP Pass */}
                  <div className="col-lg-4">
                    <div className="ticket-card-modern featured" onClick={() => handleTicketSelect('vip')}>
                      <div className="popular-badge"><i className="fa fa-star"></i> Most Popular</div>
                      <div className="ticket-header">
                        <div className="ticket-icon vip-icon"><i className="fa fa-diamond"></i></div>
                        <h3>VIP Pass</h3>
                      </div>
                      <div className="ticket-price"><span className="currency">$</span><span className="amount">299</span></div>
                      <div className="ticket-features">
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Full Event Access (All Days)</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Priority Seating & VIP Lounge</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Premium Catering & Drinks</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Exclusive Meet & Greet</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>After Party Access</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Premium Swag Bag & Gifts</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Certificate of Attendance</span></div>
                      </div>
                      <button className="btn-select-ticket btn-warning">Select Ticket <i className="fa fa-arrow-right ms-2"></i></button>
                    </div>
                  </div>

                  {/* Group Pass */}
                  <div className="col-lg-4">
                    <div className="ticket-card-modern" onClick={() => handleTicketSelect('group')}>
                      <div className="ticket-header">
                        <div className="ticket-icon"><i className="fa fa-users"></i></div>
                        <h3>Group Pass</h3>
                      </div>
                      <div className="ticket-price"><span className="currency">$</span><span className="amount">99</span><span className="per-person">/person</span></div>
                      <div className="ticket-features">
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Per Person (Min. 5 People)</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Full Event Access</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Coffee-break & Lunch</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Group Seating Arrangement</span></div>
                        <div className="feature-item"><i className="fa fa-check-circle text-success"></i><span>Networking Opportunities</span></div>
                      </div>
                      <button className="btn-select-ticket btn-success">Select Ticket <i className="fa fa-arrow-right ms-2"></i></button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registration Confirmation Modal - Updated (View My Tickets button removed) */}
      {showConfirmation && registeredExpo && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 10000 }} onClick={closeConfirmationModal}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content confirmation-modal">
              <div className="modal-header confirmation-header">
                <div className="confirmation-icon"><i className="fa fa-check-circle"></i></div>
                <button type="button" className="btn-close" onClick={closeConfirmationModal}></button>
              </div>
              <div className="modal-body confirmation-body">
                <h2>Congratulations!</h2>
                <h3>You have successfully registered for</h3>
                <h4>"{registeredExpo.title}"</h4>
                <div className="ticket-type-badge" style={{ background: registeredExpo.ticketType === 'vip' ? 'linear-gradient(135deg, #f9488b, #ff6b9d)' : registeredExpo.ticketType === 'group' ? 'linear-gradient(135deg, #28a745, #34ce57)' : 'linear-gradient(135deg, #007bff, #0056b3)', padding: '10px 20px', borderRadius: '30px', margin: '15px auto', display: 'inline-block', color: 'white' }}>
                  <i className="fa fa-ticket me-2"></i>{registeredExpo.ticketName} - ${registeredExpo.ticketPrice}
                </div>
                <div className="ticket-card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', borderRadius: '15px', margin: '20px 0', color: 'white' }}>
                  <div style={{ fontSize: '14px', opacity: '0.9', marginBottom: '5px' }}>🎫 Your Ticket ID</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', letterSpacing: '3px', fontFamily: 'monospace', background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '10px', border: '2px dashed rgba(255,255,255,0.5)' }}>{registeredExpo.ticketId}</div>
                </div>
                <div className="confirmation-details">
                  <div className="detail-item"><i className="fa fa-calendar"></i><span><strong>Date:</strong> {formatFullDate(registeredExpo.startDate)} - {formatFullDate(registeredExpo.endDate)}</span></div>
                  <div className="detail-item"><i className="fa fa-map-marker"></i><span><strong>Location:</strong> {registeredExpo.location || "TBD"}</span></div>
                  <div className="detail-item"><i className="fa fa-tag"></i><span><strong>Theme:</strong> {registeredExpo.theme || "General Business"}</span></div>
                  <div className="detail-item email-notice"><i className="fa fa-envelope"></i><span>A confirmation email with ticket has been sent to <strong>{user?.email}</strong></span></div>
                </div>
                <p className="confirmation-message">Please save your Ticket ID above. You'll need it for entry at the venue.</p>
              </div>
              <div className="modal-footer confirmation-footer">
                <button className="btn btn-primary" onClick={closeConfirmationModal}>
                  <i className="fa fa-check me-2"></i> Got it!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {showForm && selectedExpo && selectedTicket && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 9999 }} onClick={() => { if (!isSubmitting) { setShowForm(false); setSelectedExpo(null); setSelectedTicket(null); } }}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title"><i className="fa fa-ticket me-2"></i>Confirm Your Registration for {selectedExpo.title}</h5>
                <button type="button" className="btn-close" onClick={() => { if (!isSubmitting) { setShowForm(false); setSelectedExpo(null); setSelectedTicket(null); } }} disabled={isSubmitting}></button>
              </div>
              <div className="modal-body">
                <div className="bg-light p-3 mb-3 rounded">
                  <h6>Registration Details:</h6>
                  <p className="mb-1"><b>Name:</b> {user?.name}</p>
                  <p className="mb-1"><b>Email:</b> {user?.email}</p>
                  <p className="mb-1"><b>Expo:</b> {selectedExpo?.title}</p>
                  <div className="alert alert-info mt-2"><i className="fa fa-ticket me-2"></i><strong>Ticket Type:</strong> {ticketPrices[selectedTicket].name} - ${ticketPrices[selectedTicket].price}</div>
                  <p className="mb-1"><b>Date:</b> {formatDate(selectedExpo?.startDate)} - {formatDate(selectedExpo?.endDate)}</p>
                </div>
                <p className="mb-0">Please confirm your registration for this expo. A confirmation email with your unique Ticket ID will be sent to your email address.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { if (!isSubmitting) { setShowForm(false); setSelectedExpo(null); setSelectedTicket(null); } }} disabled={isSubmitting}><i className="fa fa-times me-2"></i>Cancel</button>
                <button type="button" className="btn btn-success" onClick={submitRegistration} disabled={isSubmitting}>
                  {isSubmitting ? <><i className="fa fa-spinner fa-spin me-2"></i>Processing...</> : <><i className="fa fa-check me-2"></i>Confirm Registration</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exhibitor Application Modal */}
      {showExhibitorModal && selectedExpoForExhibitor && (
        <div className="ed-modal-overlay" onClick={(e) => e.target === e.currentTarget && closeExhibitorModal()}>
          <div className="ed-modal" onClick={(e) => e.stopPropagation()}>
            {exhibitorSubmitSuccess ? (
              <>
                <div className="ed-modal-header">
                  <div><div className="ed-modal-badge"><i className="fa fa-check-circle"></i> SUCCESS</div><h3 className="ed-modal-title">Application Submitted!</h3></div>
                  <button className="ed-modal-close" onClick={closeExhibitorModal}><i className="fa fa-times"></i></button>
                </div>
                <div className="ed-modal-success">
                  <div className="ed-modal-success-icon"><i className="fa fa-check-circle"></i></div>
                  <h3>Request Sent to Admin</h3>
                  <p>Your exhibitor profile has been submitted for <strong>{selectedExpoForExhibitor?.title}</strong>. The admin will review your application and approve or decline it shortly.</p>
                  <div className="ed-modal-success-actions"><button className="ed-btn-apply" onClick={closeExhibitorModal}><i className="fa fa-th-large me-2"></i> Browse More Expos</button></div>
                </div>
              </>
            ) : (
              <>
                <div className="ed-modal-header">
                  <div>
                    <div className="ed-modal-badge"><i className="fa fa-building"></i> EXHIBITOR APPLICATION</div>
                    <h3 className="ed-modal-title">Apply as Exhibitor</h3>
                    <div className="ed-modal-subtitle"><i className="fa fa-map-marker"></i> {selectedExpoForExhibitor?.location || "TBD"} <i className="fa fa-calendar"></i> {formatDate(selectedExpoForExhibitor?.startDate)} - {formatDate(selectedExpoForExhibitor?.endDate)}</div>
                  </div>
                  <button className="ed-modal-close" onClick={closeExhibitorModal} disabled={exhibitorSubmitLoading}><i className="fa fa-times"></i></button>
                </div>
                <div className="ed-modal-body">
                  <div className="ed-modal-expo-strip">
                    <div className="ed-modal-expo-icon"><i className="fa fa-calendar"></i></div>
                    <div className="ed-modal-expo-info"><strong>{selectedExpoForExhibitor?.title}</strong><span><i className="fa fa-map-marker"></i> {selectedExpoForExhibitor?.location || "TBD"} · <i className="fa fa-calendar"></i> {formatDate(selectedExpoForExhibitor?.startDate)} - {formatDate(selectedExpoForExhibitor?.endDate)}</span></div>
                  </div>
                  <div className="ed-modal-intro">Complete your exhibitor profile below. This information will be visible to event organizers and attendees once approved.</div>
                  {exhibitorApiError && <div className="ed-api-error"><i className="fa fa-exclamation-circle"></i> {exhibitorApiError}</div>}
                  <form onSubmit={handleExhibitorApply}>
                    <div className="ed-form-grid">
                      <div className={`ed-form-group ${exhibitorFieldErrors.companyName ? 'has-error' : ''} ed-span-2`}>
                        <label>Company Name <span className="ed-required">*</span></label>
                        <div className="ed-input-wrap"><i className="fa fa-building"></i><input type="text" name="companyName" placeholder="Acme Corporation" value={exhibitorProfile.companyName} onChange={handleExhibitorProfileChange} disabled={exhibitorSubmitLoading} /></div>
                        {exhibitorFieldErrors.companyName && <div className="ed-field-err"><i className="fa fa-exclamation-circle"></i> {exhibitorFieldErrors.companyName}</div>}
                      </div>
                      <div className={`ed-form-group ${exhibitorFieldErrors.contactEmail ? 'has-error' : ''}`}>
                        <label>Contact Email <span className="ed-required">*</span></label>
                        <div className="ed-input-wrap"><i className="fa fa-envelope"></i><input type="email" name="contactEmail" placeholder="contact@company.com" value={exhibitorProfile.contactEmail} onChange={handleExhibitorProfileChange} disabled={exhibitorSubmitLoading} /></div>
                        {exhibitorFieldErrors.contactEmail && <div className="ed-field-err"><i className="fa fa-exclamation-circle"></i> {exhibitorFieldErrors.contactEmail}</div>}
                      </div>
                      <div className="ed-form-group">
                        <label>Contact Phone</label>
                        <div className="ed-input-wrap"><i className="fa fa-phone"></i><input type="tel" name="contactPhone" placeholder="+1 (555) 000-0000" value={exhibitorProfile.contactPhone} onChange={handleExhibitorProfileChange} disabled={exhibitorSubmitLoading} /></div>
                      </div>
                      <div className="ed-form-group ed-span-2">
                        <label>Logo URL <span className="ed-optional">(optional)</span></label>
                        <div className="ed-input-wrap"><i className="fa fa-image"></i><input type="url" name="logo" placeholder="https://yourcompany.com/logo.png" value={exhibitorProfile.logo} onChange={handleExhibitorProfileChange} disabled={exhibitorSubmitLoading} /></div>
                      </div>
                      <div className="ed-form-group ed-span-2">
                        <label>Products / Services <span className="ed-optional">(comma-separated)</span></label>
                        <div className="ed-input-wrap"><i className="fa fa-tag"></i><input type="text" name="products" placeholder="Product A, Service B, Solution C" value={exhibitorProfile.products} onChange={handleExhibitorProfileChange} disabled={exhibitorSubmitLoading} /></div>
                      </div>
                      <div className={`ed-form-group ${exhibitorFieldErrors.description ? 'has-error' : ''} ed-span-2`}>
                        <label>Company Description <span className="ed-required">*</span></label>
                        <div className="ed-input-wrap ed-textarea-wrap"><i className="fa fa-align-left"></i><textarea name="description" rows="4" placeholder="Tell attendees about your company, what you offer, and why they should visit your booth…" value={exhibitorProfile.description} onChange={handleExhibitorProfileChange} disabled={exhibitorSubmitLoading}></textarea></div>
                        {exhibitorFieldErrors.description && <div className="ed-field-err"><i className="fa fa-exclamation-circle"></i> {exhibitorFieldErrors.description}</div>}
                      </div>
                    </div>
                    <div className="ed-modal-note"><i className="fa fa-info-circle"></i> Your application will be sent to the admin for review. You'll be notified once it's approved.</div>
                    <div className="ed-modal-actions">
                      <button type="button" className="ed-btn-cancel" onClick={closeExhibitorModal} disabled={exhibitorSubmitLoading}>Cancel</button>
                      <button type="submit" className="ed-btn-apply" disabled={exhibitorSubmitLoading}>{exhibitorSubmitLoading ? <><i className="fa fa-spinner fa-spin me-2"></i> Submitting...</> : <><i className="fa fa-paper-plane me-2"></i> Submit Application</>}</button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .modal-lg { max-width: 800px; }
        .field-error { color: #dc3545; font-size: 0.875rem; margin-top: 0.25rem; display: block; }
        .ticket-card-select { transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .ticket-card-select:hover { transform: translateY(-5px); box-shadow: 0 10px 30px rgba(0,0,0,0.15); }
        .ticket-card-select.featured { border: 2px solid #f9488b; position: relative; }
        .ticket-card-modern { background: white; border-radius: 24px; padding: 30px 24px; text-align: center; transition: all 0.3s ease; cursor: pointer; position: relative; box-shadow: 0 5px 20px rgba(0,0,0,0.05); border: 1px solid rgba(0,0,0,0.05); height: 100%; display: flex; flex-direction: column; }
        .ticket-card-modern:hover { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(0,0,0,0.12); border-color: rgba(249,72,139,0.2); }
        .ticket-card-modern.featured { border: 2px solid #f9488b; background: linear-gradient(135deg, #ffffff 0%, #fff5f8 100%); position: relative; overflow: hidden; }
        .ticket-card-modern.featured::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #f9488b, #ff6b9d); }
        .popular-badge { position: absolute; top: 20px; right: 20px; background: linear-gradient(135deg, #f9488b, #ff6b9d); color: white; padding: 6px 14px; border-radius: 30px; font-size: 12px; font-weight: 600; letter-spacing: 0.5px; box-shadow: 0 2px 8px rgba(249,72,139,0.3); }
        .ticket-header { margin-bottom: 20px; }
        .ticket-icon { width: 70px; height: 70px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: white; font-size: 28px; transition: all 0.3s ease; }
        .ticket-card-modern.featured .ticket-icon { background: linear-gradient(135deg, #f9488b, #ff6b9d); }
        .vip-icon { background: linear-gradient(135deg, #f9488b, #ff6b9d); }
        .ticket-header h3 { font-size: 24px; font-weight: 700; margin: 0; color: #1a1a2e; }
        .ticket-price { margin: 20px 0; padding: 15px 0; border-top: 1px solid #eef2f6; border-bottom: 1px solid #eef2f6; }
        .ticket-price .currency { font-size: 24px; font-weight: 600; color: #f9488b; vertical-align: top; line-height: 1.2; }
        .ticket-price .amount { font-size: 48px; font-weight: 800; color: #1a1a2e; margin: 0 4px; }
        .ticket-price .per-person { font-size: 14px; color: #6c757d; margin-left: 4px; }
        .ticket-features { flex-grow: 1; margin: 20px 0; text-align: left; }
        .feature-item { display: flex; align-items: center; gap: 12px; padding: 8px 0; font-size: 14px; color: #4a5568; }
        .feature-item i { width: 20px; font-size: 14px; flex-shrink: 0; }
        .feature-item i.fa-check-circle { color: #10b981; }
        .btn-select-ticket { width: 100%; padding: 14px; border: none; border-radius: 12px; font-weight: 600; font-size: 16px; transition: all 0.3s ease; cursor: pointer; margin-top: 20px; }
        .btn-select-ticket.btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
        .btn-select-ticket.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(102,126,234,0.4); }
        .btn-select-ticket.btn-warning { background: linear-gradient(135deg, #f9488b, #ff6b9d); color: white; }
        .btn-select-ticket.btn-warning:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(249,72,139,0.4); }
        .btn-select-ticket.btn-success { background: linear-gradient(135deg, #10b981, #059669); color: white; }
        .btn-select-ticket.btn-success:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(16,185,129,0.4); }
        @media (max-width: 768px) { .ticket-card-modern { padding: 20px; } .ticket-price .amount { font-size: 36px; } .ticket-header h3 { font-size: 20px; } }
      `}</style>
    </>
  );
};

export default Expos;