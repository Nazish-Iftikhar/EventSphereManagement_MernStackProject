import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ShowExpo.css";
import { useNavigate } from "react-router-dom";

function ShowExpo() {
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const navigate = useNavigate();

  const fetchExpos = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/expo/list");
      setExpos(res.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching expos:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpos();
  }, []);

  const handleDeleteClick = (expo) => {
    setSelectedExpo(expo);
    setShowDeleteModal(true);
  };

  const deleteExpo = async () => {
    if (!selectedExpo) return;

    setDeleteLoading(true);
    try {
      await axios.delete(`http://localhost:3000/api/expo/delete/${selectedExpo._id}`);
      setExpos(expos.filter((expo) => expo._id !== selectedExpo._id));
      setShowDeleteModal(false);
      setSelectedExpo(null);
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleViewImage = async (imagePath) => {
    setImageLoading(true);
    setSelectedImage(`http://localhost:3000/uploads/${imagePath}`);
    setImageLoading(false);
  };

  const getStatusColor = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return { class: "status-upcoming", label: "Upcoming" };
    if (now > end) return { class: "status-completed", label: "Completed" };
    return { class: "status-active", label: "Active" };
  };

  if (loading) {
    return (
      <div className="expo-container">
        <div className="loading-state">
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <p className="loading-text">Loading exhibition data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="expo-container">
      {/* Header Section */}
      <div className="expo-header-section">
        <div className="header-content">
          <h1 className="expo-title">Exhibition Management</h1>
          <p className="expo-subtitle">Manage and monitor all exhibition events</p>
        </div>
        <button 
          className="btn-create" 
          onClick={() => navigate("/add-expo")}
        >
          <svg className="btn-icon" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <span>Create Exhibition</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M8 8h8v8H8z" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Exhibitions</span>
            <span className="stat-value">{expos.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon active">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4l3 3" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Active Events</span>
            <span className="stat-value">
              {expos.filter(e => {
                const now = new Date();
                return new Date(e.startDate) <= now && new Date(e.endDate) >= now;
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
              {expos.filter(e => new Date(e.startDate) > new Date()).length}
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
              {expos.filter(e => new Date(e.endDate) < new Date()).length}
            </span>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="table-wrapper">
        {expos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M8 8h8v8H8z" />
                <path d="M3 10h18M3 14h18" />
              </svg>
            </div>
            <h3 className="empty-state-title">No Exhibitions Found</h3>
            <p className="empty-state-description">
              Create your first exhibition event to get started
            </p>
            <button 
              className="btn btn-primary" 
              onClick={() => navigate("/add-expo")}
            >
              Create Exhibition
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="expo-table">
              <thead>
                <tr>
                  <th>Event Details</th>
                  <th>Theme & Location</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Floor Plan</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expos.map((expo, index) => {
                  const status = getStatusColor(expo.startDate, expo.endDate);
                  return (
                    <tr key={expo._id} className="expo-row">
                      <td>
                        <div className="event-info">
                          <span className="event-index">#{String(index + 1).padStart(2, '0')}</span>
                          <div className="event-details">
                            <span className="event-title">{expo.title}</span>
                            <span className="event-description">{expo.description}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="location-info">
                          <span className="event-theme">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M12 8v8M8 12h8" />
                            </svg>
                            {expo.theme}
                          </span>
                          <span className="event-location">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            {expo.location}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="duration-info">
                          <span className="date-range">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                              <path d="M16 2v4M8 2v4M3 10h18" />
                            </svg>
                            {new Date(expo.startDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                          <span className="date-arrow">→</span>
                          <span className="date-range">
                            {new Date(expo.endDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric',
                              year: 'numeric'
                            })}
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
                        {expo.floorPlanImage ? (
                          <button
                            className="btn-view"
                            onClick={() => handleViewImage(expo.floorPlanImage)}
                            disabled={imageLoading}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="2" y="2" width="20" height="20" rx="2.18" />
                              <path d="M8 2v20M16 2v20M2 8h20M2 16h20" />
                            </svg>
                            <span>View Plan</span>
                          </button>
                        ) : (
                          <span className="no-image">No floor plan</span>
                        )}
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            className="action-btn edit-btn"
                            onClick={() => navigate(`/edit-expo/${expo._id}`)}
                            title="Edit exhibition"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17 3l4 4-7 7H10v-4l7-7z" />
                              <path d="M4 20h16" />
                            </svg>
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => handleDeleteClick(expo)}
                            title="Delete exhibition"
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

      {/* Image Modal */}
      {selectedImage && (
        <div className="image-modal-overlay" onClick={() => setSelectedImage(null)}>
          <div className="image-modal-content" onClick={e => e.stopPropagation()}>
            <button className="image-modal-close" onClick={() => setSelectedImage(null)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            {imageLoading ? (
              <div className="image-loading">
                <div className="spinner"></div>
              </div>
            ) : (
              <img
                src={selectedImage}
                alt="Floor Plan"
                className="modal-image"
                onLoad={() => setImageLoading(false)}
              />
            )}
            <div className="image-modal-footer">
              <p>Floor Plan - {expos.find(e => e.floorPlanImage === selectedImage?.split('/').pop())?.title}</p>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedExpo && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="delete-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-icon">🗑️</div>
              <h3 className="modal-title">Delete Exhibition</h3>
            </div>
            <div className="modal-content">
              <p>
                Are you sure you want to delete <strong>"{selectedExpo.title}"</strong>?
              </p>
              <p className="modal-warning">
                This will permanently remove the exhibition and all associated data.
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
                onClick={deleteExpo}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <>
                    <span className="btn-spinner"></span>
                    Deleting...
                  </>
                ) : (
                  'Delete Exhibition'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShowExpo;