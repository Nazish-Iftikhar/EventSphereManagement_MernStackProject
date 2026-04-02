import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./ShowSession.css";

function ShowSession() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/session/list");
      setSessions(res.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (session) => {
    setSelectedSession(session);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedSession) return;

    setDeleteLoading(true);
    try {
      await axios.delete(`http://localhost:3000/api/session/delete/${selectedSession._id}`);
      setSessions(sessions.filter((session) => session._id !== selectedSession._id));
      setShowDeleteModal(false);
      setSelectedSession(null);
    } catch (error) {
      console.log(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const getSessionStatus = (startTime, endTime) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (now < start) return { class: "status-upcoming", label: "Upcoming" };
    if (now > end) return { class: "status-completed", label: "Completed" };
    return { class: "status-live", label: "Live Now" };
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredSessions = sessions.filter(session => {
    if (filter === "all") return true;
    const status = getSessionStatus(session.startTime, session.endTime).label.toLowerCase();
    return status.includes(filter);
  });

  if (loading) {
    return (
      <div className="session-container">
        <div className="loading-state">
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <p className="loading-text">Loading session data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="session-container">
      {/* Header Section */}
      <div className="session-header">
        <div className="header-content">
          <h1 className="page-title">Session Management</h1>
          <p className="page-subtitle">Manage and monitor all exhibition sessions</p>
        </div>
        <Link to="/add-session" className="btn-create">
          <svg className="btn-icon" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <span>Create Session</span>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M8 7h8M8 12h8M8 17h4" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Sessions</span>
            <span className="stat-value">{sessions.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon live">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4l3 3" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Live Now</span>
            <span className="stat-value">
              {sessions.filter(s => {
                const now = new Date();
                return new Date(s.startTime) <= now && new Date(s.endTime) >= now;
              }).length}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon upcoming">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Upcoming</span>
            <span className="stat-value">
              {sessions.filter(s => new Date(s.startTime) > new Date()).length}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon completed">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12l3 3 6-6" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Completed</span>
            <span className="stat-value">
              {sessions.filter(s => new Date(s.endTime) < new Date()).length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button 
          className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Sessions
        </button>
        <button 
          className={`filter-tab ${filter === 'live' ? 'active' : ''}`}
          onClick={() => setFilter('live')}
        >
          Live Now
        </button>
        <button 
          className={`filter-tab ${filter === 'upcoming' ? 'active' : ''}`}
          onClick={() => setFilter('upcoming')}
        >
          Upcoming
        </button>
        <button 
          className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed
        </button>
      </div>

      {/* Table Section */}
      <div className="table-wrapper">
        {filteredSessions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M8 7h8M8 12h8M8 17h4" />
              </svg>
            </div>
            <h3 className="empty-state-title">No Sessions Found</h3>
            <p className="empty-state-description">
              {filter === 'all' 
                ? "Get started by creating your first session" 
                : `No ${filter} sessions available at the moment`}
            </p>
            {filter === 'all' && (
              <Link to="/add-session" className="btn btn-primary">
                Create Session
              </Link>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="session-table">
              <thead>
                <tr>
                  <th>Session Details</th>
                  <th>Expo</th>
                  <th>Speaker & Topic</th>
                  <th>Location</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((session, index) => {
                  const status = getSessionStatus(session.startTime, session.endTime);
                  return (
                    <tr key={session._id} className="session-row">
                      <td>
                        <div className="session-info">
                          <span className="session-index">#{String(index + 1).padStart(2, '0')}</span>
                          <div className="session-details">
                            <span className="session-title">{session.title}</span>
                            <span className="session-id">ID: {session._id.slice(-6)}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="expo-info">
                          <span className="expo-name">
                            {session.expo ? session.expo.title : "Independent Session"}
                          </span>
                          {session.expo && (
                            <span className="expo-badge">Expo Event</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="speaker-info">
                          <span className="speaker-name">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                            {session.speaker}
                          </span>
                          <span className="session-topic">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M12 16v-4M12 8h.01" />
                            </svg>
                            {session.topic}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="session-location">
                          <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                          {session.location}
                        </span>
                      </td>
                      <td>
                        <div className="schedule-info">
                          <span className="schedule-date">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                              <path d="M16 2v4M8 2v4M3 10h18" />
                            </svg>
                            {formatDate(session.startTime)}
                          </span>
                          <span className="schedule-time">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M12 6v6l4 2" />
                            </svg>
                            {formatTime(session.startTime)} - {formatTime(session.endTime)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${status.class}`}>
                          <span className="status-indicator">●</span>
                          {status.label}
                        </span>
                      </td>
                      <td>
                        <div className="action-group">
                          <Link
                            to={`/edit-session/${session._id}`}
                            className="action-btn edit-btn"
                            title="Edit session"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17 3l4 4-7 7H10v-4l7-7z" />
                              <path d="M4 20h16" />
                            </svg>
                          </Link>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => handleDeleteClick(session)}
                            title="Delete session"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedSession && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="delete-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-icon">🗑️</div>
              <h3 className="modal-title">Delete Session</h3>
            </div>
            <div className="modal-content">
              <p>
                Are you sure you want to delete <strong>"{selectedSession.title}"</strong>?
              </p>
              <p className="modal-warning">
                This action cannot be undone. All associated data will be permanently removed.
              </p>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <>
                    <span className="btn-spinner"></span>
                    Deleting...
                  </>
                ) : (
                  'Delete Session'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShowSession;