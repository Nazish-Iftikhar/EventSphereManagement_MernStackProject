import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./ShowBooth.css";

function ShowBooth() {
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const fetchBooths = async () => {
      try {
        const token = localStorage.getItem("adminToken");
        
        if (!token) {
          setError("Authentication token not found");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          "http://localhost:3000/api/booth/list",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setBooths(res.data.data);
        setError(null);
      } catch (error) {
        console.log("Error fetching booths:", error);
        setError(error.response?.data?.message || "Failed to fetch booths");
      } finally {
        setLoading(false);
      }
    };

    fetchBooths();
  }, []);

  const handleDeleteClick = (booth) => {
    setSelectedBooth(booth);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedBooth) return;

    setDeleteLoading(true);
    try {
      const token = localStorage.getItem("adminToken");
      
      await axios.delete(
        `http://localhost:3000/api/booth/delete/${selectedBooth._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setBooths(booths.filter((booth) => booth._id !== selectedBooth._id));
      setShowDeleteModal(false);
      setSelectedBooth(null);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to delete booth");
    } finally {
      setDeleteLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      available: { class: "status-badge status-available", label: "Available", icon: "●" },
      reserved: { class: "status-badge status-reserved", label: "Reserved", icon: "●" },
      occupied: { class: "status-badge status-occupied", label: "Occupied", icon: "●" }
    };

    const config = statusConfig[status] || statusConfig.available;
    return (
      <span className={config.class}>
        <span className="status-indicator">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="showbooth-container">
        <div className="loading-state">
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <p className="loading-text">Loading booth data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="showbooth-container">
        <div className="error-state">
          <div className="error-icon">!</div>
          <h3>Unable to Load Booths</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="showbooth-container">
      {/* Header Section */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">Booth Management</h1>
          <p className="page-subtitle">Manage and monitor exhibition booth inventory</p>
        </div>
        <Link to="/add-booth" className="btn-create">
          <svg className="btn-icon" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <span>Create New Booth</span>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Booths</span>
            <span className="stat-value">{booths.length}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon available">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12l3 3 6-6" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Available</span>
            <span className="stat-value">
              {booths.filter(b => b.status === 'available').length}
            </span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon reserved">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Reserved</span>
            <span className="stat-value">
              {booths.filter(b => b.status === 'reserved').length}
            </span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon occupied">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v8M8 12h8" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Occupied</span>
            <span className="stat-value">
              {booths.filter(b => b.status === 'occupied').length}
            </span>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="table-wrapper">
        {booths.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 9h6v6H9z" />
              </svg>
            </div>
            <h3 className="empty-state-title">No Booths Found</h3>
            <p className="empty-state-description">
              Get started by creating your first exhibition booth
            </p>
            <Link to="/add-booth" className="btn btn-primary">
              Create Booth
            </Link>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Booth Details</th>
                <th>Expo</th>
                <th>Specifications</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {booths.map((booth) => (
                <tr key={booth._id} className="table-row">
                  <td>
                    <div className="booth-primary">
                      <span className="booth-number">Booth #{booth.boothNumber}</span>
                      <span className="booth-id">ID: {booth._id.slice(-6)}</span>
                    </div>
                  </td>
                  <td>
                    <div className="expo-info">
                      <span className="expo-title">
                        {booth.expo ? booth.expo.title : "Unassigned"}
                      </span>
                      {booth.expo && (
                        <span className="expo-date">
                          {new Date(booth.expo.startDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="specs-list">
                      <span className="spec-item">
                        <svg className="spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 8h16M4 16h16" />
                        </svg>
                        {booth.size}
                      </span>
                      <span className="spec-item">
                        <svg className="spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M12 2v20M2 12h20" />
                        </svg>
                        {booth.location}
                      </span>
                    </div>
                  </td>
                  <td>{getStatusBadge(booth.status)}</td>
                  <td>
                    <div className="action-group">
                      <Link
                        to={`/edit-booth/${booth._id}`}
                        className="action-btn edit-btn"
                        title="Edit booth"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 3l4 4-7 7H10v-4l7-7z" />
                          <path d="M4 20h16" />
                        </svg>
                      </Link>
                      <button
                        className="action-btn delete-btn"
                        onClick={() => handleDeleteClick(booth)}
                        title="Delete booth"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedBooth && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="delete-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-icon">⚠️</div>
              <h3 className="modal-title">Confirm Deletion</h3>
            </div>
            <div className="modal-content">
              <p>
                Are you sure you want to delete <strong>Booth #{selectedBooth.boothNumber}</strong>?
              </p>
              <p className="modal-warning">This action cannot be undone.</p>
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
                  'Delete Booth'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShowBooth;