import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

function Dashboard({ children }) {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState({ name: "Admin", email: "admin@expo.com" });
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalExpos: 0,
    totalBooths: 0,
    totalFeedbacks: 0,
    totalRegistrations: 0,
    recentUsers: [],
    recentExpos: [],
    expoStats: [],
    monthlyRegistrations: { months: [], counts: [] },
    boothStatusStats: { available: 0, reserved: 0, occupied: 0 },
    recentFeedbacks: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/login");
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("adminToken");
      
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        
        console.log("Fetching data from backend...");
        
        // Fetch all data in parallel with correct endpoints
        const promises = [
          // User management - using /api/user/list
          axios.get("http://localhost:3000/api/user/list", {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(err => {
            console.error("Users API error:", err.response?.status, err.response?.data);
            return { data: { data: [] } };
          }),
          // Expo events - using /api/expo/list
          axios.get("http://localhost:3000/api/expo/list", {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(err => {
            console.error("Expos API error:", err.response?.status, err.response?.data);
            return { data: { data: [] } };
          }),
          // Booth management - using /api/booth/list
          axios.get("http://localhost:3000/api/booth/list", {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(err => {
            console.error("Booths API error:", err.response?.status, err.response?.data);
            return { data: { data: [] } };
          }),
          // Feedback - using /api/feedback/list
          axios.get("http://localhost:3000/api/feedback/list", {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(err => {
            console.error("Feedbacks API error:", err.response?.status, err.response?.data);
            return { data: { data: [] } };
          }),
          // Registration - using /api/registration/list
          axios.get("http://localhost:3000/api/registration/list", {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(err => {
            console.error("Registrations API error:", err.response?.status, err.response?.data);
            return { data: { data: [] } };
          })
        ];

        const [usersRes, exposRes, boothsRes, feedbacksRes, registrationsRes] = await Promise.all(promises);

        // Extract data arrays from the response structure
        const users = usersRes.data?.data || [];
        const expos = exposRes.data?.data || [];
        const booths = boothsRes.data?.data || [];
        const feedbacks = feedbacksRes.data?.data || [];
        const registrations = registrationsRes.data?.data || [];

        console.log("Data fetched successfully:", {
          users: users.length,
          expos: expos.length,
          booths: booths.length,
          feedbacks: feedbacks.length,
          registrations: registrations.length
        });

        // Calculate booth status statistics
        const boothStatusStats = {
          available: booths.filter(b => b.status === 'available').length,
          reserved: booths.filter(b => b.status === 'reserved').length,
          occupied: booths.filter(b => b.status === 'occupied').length
        };

        // Calculate expo statistics
        const expoStats = expos.map(expo => ({
          title: expo.title,
          registrations: registrations.filter(reg => {
            const expoId = reg.expo?._id || reg.expo;
            return expoId === expo._id;
          }).length,
          feedbacks: feedbacks.filter(fb => {
            const expoId = fb.expo?._id || fb.expo;
            return expoId === expo._id;
          }).length
        }));

        // Calculate monthly registrations (last 6 months)
        const monthlyRegistrations = calculateMonthlyRegistrations(registrations);

        // Get recent users (last 5)
        const recentUsers = [...users]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        // Get recent expos (last 5)
        const recentExpos = [...expos]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        // Get recent feedbacks (last 5)
        const recentFeedbacks = [...feedbacks]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        setDashboardData({
          totalUsers: users.length,
          totalExpos: expos.length,
          totalBooths: booths.length,
          totalFeedbacks: feedbacks.length,
          totalRegistrations: registrations.length,
          recentUsers,
          recentExpos,
          expoStats,
          monthlyRegistrations,
          boothStatusStats,
          recentFeedbacks
        });

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setError("Failed to load dashboard data. Please check if backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // Helper function to calculate monthly registrations
  const calculateMonthlyRegistrations = (registrations) => {
    const months = [];
    const counts = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      months.push(monthName);
      
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const count = registrations.filter(reg => {
        const regDate = new Date(reg.registeredAt);
        return regDate >= monthStart && regDate <= monthEnd;
      }).length;
      
      counts.push(count);
    }
    
    return { months, counts };
  };

  // Chart configurations
  const barChartData = {
    labels: dashboardData.expoStats.map(stat => 
      stat.title?.length > 15 ? stat.title.substring(0, 15) + '...' : (stat.title || 'Unknown')
    ),
    datasets: [
      {
        label: 'Registrations',
        data: dashboardData.expoStats.map(stat => stat.registrations || 0),
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
        borderRadius: 5,
      },
      {
        label: 'Feedbacks',
        data: dashboardData.expoStats.map(stat => stat.feedbacks || 0),
        backgroundColor: 'rgba(255, 99, 132, 0.8)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1,
        borderRadius: 5,
      }
    ]
  };

  const pieChartData = {
    labels: ['Available', 'Reserved', 'Occupied'],
    datasets: [
      {
        data: [
          dashboardData.boothStatusStats.available,
          dashboardData.boothStatusStats.reserved,
          dashboardData.boothStatusStats.occupied
        ],
        backgroundColor: [
          'rgba(75, 192, 192, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(255, 99, 132, 0.8)'
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(255, 99, 132, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  const lineChartData = {
    labels: dashboardData.monthlyRegistrations.months || [],
    datasets: [
      {
        label: 'Registrations',
        data: dashboardData.monthlyRegistrations.counts || [],
        fill: true,
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
        tension: 0.4,
        pointBackgroundColor: 'rgba(54, 162, 235, 1)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 10,
        titleFont: {
          size: 13
        },
        bodyFont: {
          size: 12
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="container-scroller">
        <div className="d-flex justify-content-center align-items-center vh-100">
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-scroller">
      {/* Navbar */}
      <nav className="navbar default-layout-navbar col-lg-12 col-12 p-0 fixed-top d-flex flex-row">
        <div className="text-center navbar-brand-wrapper d-flex align-items-center justify-content-center">
          {/* Removed logo images - just showing brand name */}
          <a className="navbar-brand brand-logo" href="#">
            <h3 className="text-white mb-0">EventSphere</h3>
          </a>
          <a className="navbar-brand brand-logo-mini" href="#">
            <h5 className="text-white mb-0">ES</h5>
          </a>
        </div>
        <div className="navbar-menu-wrapper d-flex align-items-stretch">
          <button
            className="navbar-toggler navbar-toggler align-self-center"
            type="button"
            data-toggle="minimize"
          >
            <span className="mdi mdi-menu"></span>
          </button>
          <div className="search-field d-none d-xl-block">
            <form className="d-flex align-items-center h-100" action="#">
              <div className="input-group">
                <div className="input-group-prepend bg-transparent">
                  <i className="input-group-text border-0 mdi mdi-magnify"></i>
                </div>
                <input
                  type="text"
                  className="form-control bg-transparent border-0"
                  placeholder="Search products"
                />
              </div>
            </form>
          </div>
          <ul className="navbar-nav navbar-nav-right">
            {/* Profile */}
            <li className="nav-item nav-profile dropdown">
              <a
                className="nav-link dropdown-toggle"
                id="profileDropdown"
                href="#"
                data-toggle="dropdown"
                aria-expanded="false"
              >
                <div className="nav-profile-img">
                  <img src="assets/images/faces/face28.png" alt="profile" />
                </div>
                <div className="nav-profile-text">
                  <p className="mb-0 text-black">{admin.name}</p>
                  <small className="text-muted">{admin.email}</small>
                </div>
              </a>

              <div
                className="dropdown-menu navbar-dropdown dropdown-menu-right p-0 border-0 font-size-sm"
                aria-labelledby="profileDropdown"
              >
                <div className="p-3 text-center bg-primary">
                  <img
                    className="img-avatar img-avatar48 img-avatar-thumb"
                    src="assets/images/faces/face28.png"
                    alt="profile"
                  />
                  <p className="mt-2 mb-0 text-white">{admin.name}</p>
                  <small className="text-white">{admin.email}</small>
                </div>

                <div className="p-2">
                  <a
                    className="dropdown-item py-2 d-flex align-items-center justify-content-between"
                    href="#"
                    onClick={handleLogout}
                  >
                    <span>Log Out</span>
                    <i className="mdi mdi-logout ml-1"></i>
                  </a>
                </div>
              </div>
            </li>

            {/* Notifications */}
            <li className="nav-item dropdown">
              <a
                className="nav-link count-indicator dropdown-toggle"
                id="notificationDropdown"
                href="#"
                data-toggle="dropdown"
              >
                <i className="mdi mdi-bell-outline"></i>
                <span className="count-symbol bg-danger"></span>
              </a>
              <div className="dropdown-menu dropdown-menu-right navbar-dropdown preview-list" aria-labelledby="notificationDropdown">
                <h6 className="p-3 mb-0 bg-primary text-white py-4">Notifications</h6>
                <div className="dropdown-divider"></div>
                <a className="dropdown-item preview-item" href="#">
                  <div className="preview-thumbnail">
                    <div className="preview-icon bg-success">
                      <i className="mdi mdi-calendar"></i>
                    </div>
                  </div>
                  <div className="preview-item-content d-flex align-items-start flex-column justify-content-center">
                    <h6 className="preview-subject font-weight-normal mb-1">New registrations</h6>
                    <p className="text-gray ellipsis mb-0">{dashboardData.totalRegistrations} total registrations</p>
                  </div>
                </a>
              </div>
            </li>
          </ul>
          <button
            className="navbar-toggler navbar-toggler-right d-lg-none align-self-center"
            type="button"
            data-toggle="offcanvas"
          >
            <span className="mdi mdi-menu"></span>
          </button>
        </div>
      </nav>

      {/* Page Body */}
      <div className="container-fluid page-body-wrapper">
        {/* Sidebar */}
        <nav className="sidebar sidebar-offcanvas" id="sidebar">
          <ul className="nav">
            <li className="nav-item nav-category">Main</li>
            <li className="nav-item"> 
              <Link className="nav-link" to="/dashboard"> 
                <span className="icon-bg"> 
                  <i className="mdi mdi-cube menu-icon"></i> 
                </span> 
                <span className="menu-title">Dashboard</span> 
              </Link> 
            </li>
            
            {/* Expo Management */}
            <li className="nav-item">
              <a
                className="nav-link"
                data-toggle="collapse"
                href="#ui-basic"
                aria-expanded="false"
                aria-controls="ui-basic"
              >
                <span className="icon-bg">
                  <i className="mdi mdi-crosshairs-gps menu-icon"></i>
                </span>
                <span className="menu-title">Expo Management</span>
                <i className="menu-arrow"></i>
              </a>
              <div className="collapse" id="ui-basic">
                <ul className="nav flex-column sub-menu">
                  <li className="nav-item">
                    <Link className="nav-link" to="/add-expo">Add Expo</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/expo-list">Show Expo</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/exhibitors">Show Exhibitors</Link>
                  </li>
                </ul>
              </div>
            </li>

            {/* Booth Management */}
            <li className="nav-item">
              <a
                className="nav-link"
                data-toggle="collapse"
                href="#booth-management"
                aria-expanded="false"
                aria-controls="booth-management"
              >
                <span className="icon-bg">
                  <i className="mdi mdi-view-grid menu-icon"></i>
                </span>
                <span className="menu-title">Booth Management</span>
                <i className="menu-arrow"></i>
              </a>
              <div className="collapse" id="booth-management">
                <ul className="nav flex-column sub-menu">
                  <li className="nav-item">
                    <Link className="nav-link" to="/add-booth">Add Booth</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/booth-list">Show Booth</Link>
                  </li>
                </ul>
              </div>
            </li>

            {/* Session Management */}
            <li className="nav-item">
              <a
                className="nav-link"
                data-toggle="collapse"
                href="#session-management"
                aria-expanded="false"
                aria-controls="session-management"
              >
                <span className="icon-bg">
                  <i className="mdi mdi-calendar-clock menu-icon"></i>
                </span>
                <span className="menu-title">Session Management</span>
                <i className="menu-arrow"></i>
              </a>
              <div className="collapse" id="session-management">
                <ul className="nav flex-column sub-menu">
                  <li className="nav-item">
                    <Link className="nav-link" to="/add-session">Add Session</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/session-list">Show Sessions</Link>
                  </li>
                </ul>
              </div>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/show-feedback">
                <span className="icon-bg">
                  <i className="mdi mdi-comment-text-outline menu-icon"></i>
                </span>
                <span className="menu-title">Feedbacks</span>
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/admin-contact">
                <span className="icon-bg">
                  <i className="mdi mdi-comment-text-outline menu-icon"></i>
                </span>
                <span className="menu-title">Admin Contact</span>
              </Link>
            </li>
           
            {/* Registrations Management */}
            <li className="nav-item">
              <Link className="nav-link" to="/registrations">
                <span className="icon-bg">
                  <i className="mdi mdi-ticket-account menu-icon"></i>
                </span>
                <span className="menu-title">Registrations</span>
              </Link>
            </li>

            {/* User Management */}
            <li className="nav-item">
              <Link className="nav-link" to="/users">
                <span className="icon-bg">
                  <i className="mdi mdi-account-group menu-icon"></i>
                </span>
                <span className="menu-title">Users</span>
              </Link>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#" onClick={handleLogout}>
                <span className="icon-bg">
                  <i className="mdi mdi-logout menu-icon"></i>
                </span>
                <span className="menu-title">Log Out</span>
              </a>
            </li>
          </ul>
        </nav>

        {/* Main Panel */}
        <div className="main-panel">
          <div className="content-wrapper">
            {children ? (
              children
            ) : (
              <>
                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    <strong>Error:</strong> {error}
                    <button type="button" className="close" data-dismiss="alert" aria-label="Close">
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                )}

                {/* Welcome Section */}
                <div className="row mb-4">
                  <div className="col-12">
                    <div className="bg-gradient-primary text-white p-4 rounded">
                      <h2 className="text-white font-weight-bold mb-2">
                        Welcome back, {admin.name}! 👋
                      </h2>
                      <p className="text-white-50 mb-0">
                        Here's what's happening with your expo management system today.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Statistics Cards */}
                <div className="row mb-4">
                  <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-primary shadow h-100 py-2">
                      <div className="card-body">
                        <div className="row no-gutters align-items-center">
                          <div className="col mr-2">
                            <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                              Total Users
                            </div>
                            <div className="h5 mb-0 font-weight-bold text-gray-800">
                              {dashboardData.totalUsers}
                            </div>
                          </div>
                          <div className="col-auto">
                            <i className="mdi mdi-account-group fa-2x text-gray-300"></i>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-success shadow h-100 py-2">
                      <div className="card-body">
                        <div className="row no-gutters align-items-center">
                          <div className="col mr-2">
                            <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                              Total Expos
                            </div>
                            <div className="h5 mb-0 font-weight-bold text-gray-800">
                              {dashboardData.totalExpos}
                            </div>
                          </div>
                          <div className="col-auto">
                            <i className="mdi mdi-calendar-star fa-2x text-gray-300"></i>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-info shadow h-100 py-2">
                      <div className="card-body">
                        <div className="row no-gutters align-items-center">
                          <div className="col mr-2">
                            <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                              Total Booths
                            </div>
                            <div className="h5 mb-0 font-weight-bold text-gray-800">
                              {dashboardData.totalBooths}
                            </div>
                          </div>
                          <div className="col-auto">
                            <i className="mdi mdi-view-grid fa-2x text-gray-300"></i>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-warning shadow h-100 py-2">
                      <div className="card-body">
                        <div className="row no-gutters align-items-center">
                          <div className="col mr-2">
                            <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                              Total Registrations
                            </div>
                            <div className="h5 mb-0 font-weight-bold text-gray-800">
                              {dashboardData.totalRegistrations}
                            </div>
                          </div>
                          <div className="col-auto">
                            <i className="mdi mdi-ticket-account fa-2x text-gray-300"></i>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Charts Row */}
                <div className="row mb-4">
                  <div className="col-xl-8 col-lg-7 mb-4">
                    <div className="card shadow h-100">
                      <div className="card-header py-3 d-flex flex-row align-items-center justify-content-between">
                        <h6 className="m-0 font-weight-bold text-primary">
                          Expo Performance Overview
                        </h6>
                      </div>
                      <div className="card-body">
                        <div style={{ height: '400px' }}>
                          {dashboardData.expoStats.length > 0 ? (
                            <Bar data={barChartData} options={chartOptions} />
                          ) : (
                            <div className="text-center text-muted mt-5">
                              No expo data available
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-xl-4 col-lg-5 mb-4">
                    <div className="card shadow h-100">
                      <div className="card-header py-3 d-flex flex-row align-items-center justify-content-between">
                        <h6 className="m-0 font-weight-bold text-primary">
                          Booth Status Distribution
                        </h6>
                      </div>
                      <div className="card-body">
                        <div style={{ height: '400px' }}>
                          {dashboardData.totalBooths > 0 ? (
                            <Pie data={pieChartData} options={chartOptions} />
                          ) : (
                            <div className="text-center text-muted mt-5">
                              No booth data available
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Registration Trend Chart */}
                <div className="row mb-4">
                  <div className="col-12">
                    <div className="card shadow">
                      <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                          Registration Trend (Last 6 Months)
                        </h6>
                      </div>
                      <div className="card-body">
                        <div style={{ height: '350px' }}>
                          {dashboardData.monthlyRegistrations.months?.length > 0 ? (
                            <Line data={lineChartData} options={chartOptions} />
                          ) : (
                            <div className="text-center text-muted mt-5">
                              No registration data available
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Data Tables */}
                <div className="row">
                  <div className="col-xl-6 col-lg-6 mb-4">
                    <div className="card shadow">
                      <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                          Recent Users
                        </h6>
                      </div>
                      <div className="card-body">
                        <div className="table-responsive">
                          <table className="table table-hover">
                            <thead>
                              <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Joined</th>
                              </tr>
                            </thead>
                            <tbody>
                              {dashboardData.recentUsers.map((user, index) => (
                                <tr key={index}>
                                  <td>{user.name}</td>
                                  <td>{user.email}</td>
                                  <td>
                                    <span className={`badge badge-${user.role === 'exhibitor' ? 'success' : 'info'}`}>
                                      {user.role}
                                    </span>
                                  </td>
                                  <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                                </tr>
                              ))}
                              {dashboardData.recentUsers.length === 0 && (
                                <tr>
                                  <td colSpan="4" className="text-center text-muted">
                                    No users found
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-xl-6 col-lg-6 mb-4">
                    <div className="card shadow">
                      <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                          Recent Expos
                        </h6>
                      </div>
                      <div className="card-body">
                        <div className="table-responsive">
                          <table className="table table-hover">
                            <thead>
                              <tr>
                                <th>Title</th>
                                <th>Location</th>
                                <th>Start Date</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {dashboardData.recentExpos.map((expo, index) => (
                                <tr key={index}>
                                  <td>{expo.title}</td>
                                  <td>{expo.location || 'N/A'}</td>
                                  <td>{expo.startDate ? new Date(expo.startDate).toLocaleDateString() : 'TBD'}</td>
                                  <td>
                                    <span className={`badge badge-${expo.endDate && new Date(expo.endDate) > new Date() ? 'success' : 'secondary'}`}>
                                      {expo.endDate && new Date(expo.endDate) > new Date() ? 'Upcoming' : 'Completed'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                              {dashboardData.recentExpos.length === 0 && (
                                <tr>
                                  <td colSpan="4" className="text-center text-muted">
                                    No expos found
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Feedbacks */}
                <div className="row">
                  <div className="col-12">
                    <div className="card shadow">
                      <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                          Recent Feedbacks
                        </h6>
                      </div>
                      <div className="card-body">
                        <div className="table-responsive">
                          <table className="table table-hover">
                            <thead>
                              <tr>
                                <th>User</th>
                                <th>Expo</th>
                                <th>Rating</th>
                                <th>Message</th>
                                <th>Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {dashboardData.recentFeedbacks.map((feedback, index) => (
                                <tr key={index}>
                                  <td>{feedback.user?.name || 'Anonymous'}</td>
                                  <td>{feedback.expo?.title || 'N/A'}</td>
                                  <td>
                                    <div className="text-warning">
                                      {'★'.repeat(feedback.rating)}{'☆'.repeat(5 - feedback.rating)}
                                    </div>
                                  </td>
                                  <td>{feedback.message || 'No message'}</td>
                                  <td>{feedback.createdAt ? new Date(feedback.createdAt).toLocaleDateString() : 'N/A'}</td>
                                </tr>
                              ))}
                              {dashboardData.recentFeedbacks.length === 0 && (
                                <tr>
                                  <td colSpan="5" className="text-center text-muted">
                                    No feedbacks found
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;