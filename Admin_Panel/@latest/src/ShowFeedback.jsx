/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

function ShowFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [filter, setFilter] = useState("all"); // all, rated, commented
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      
      // Check if token exists
      if (!token) {
        toast.error("Please login again");
        return;
      }

      const res = await axios.get("http://localhost:3000/api/feedback/list", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      setFeedbacks(res.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching feedbacks:", error);
      toast.error(error.response?.data?.message || "Failed to fetch feedbacks");
      setLoading(false);
    }
  };

  const handleDelete = async (feedbackId) => {
    if (!window.confirm("Are you sure you want to delete this feedback?")) {
      return;
    }

    setDeletingId(feedbackId);
    try {
      const token = localStorage.getItem("adminToken");
      
      if (!token) {
        toast.error("Please login again");
        return;
      }

      await axios.delete(`http://localhost:3000/api/feedback/${feedbackId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Remove the deleted feedback from state
      setFeedbacks(feedbacks.filter((fb) => fb._id !== feedbackId));
      toast.success("Feedback deleted successfully");
    } catch (error) {
      console.error("Error deleting feedback:", error);
      toast.error(error.response?.data?.message || "Failed to delete feedback");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchFeedbacks();
  };

  const getStarRating = (rating) => {
    if (!rating) return "No rating";
    const fullStars = "★".repeat(rating);
    const emptyStars = "☆".repeat(5 - rating);
    return fullStars + emptyStars;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return "Invalid date";
    }
  };

  // Filter feedbacks based on selected filter and search term
  const filteredFeedbacks = feedbacks.filter((feedback) => {
    // Apply filter
    if (filter === "rated" && !feedback.rating) return false;
    if (filter === "commented" && !feedback.message) return false;
    
    // Apply search
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const userName = feedback.user?.name?.toLowerCase() || "";
      const userEmail = feedback.user?.email?.toLowerCase() || "";
      const expoName = feedback.expo?.title?.toLowerCase() || feedback.expo?.name?.toLowerCase() || "";
      const message = feedback.message?.toLowerCase() || "";
      
      return (
        userName.includes(searchLower) ||
        userEmail.includes(searchLower) ||
        expoName.includes(searchLower) ||
        message.includes(searchLower)
      );
    }
    
    return true;
  });

  // Calculate statistics
  const totalFeedbacks = feedbacks.length;
  const averageRating = totalFeedbacks > 0
    ? (feedbacks.reduce((acc, fb) => acc + (fb.rating || 0), 0) / totalFeedbacks).toFixed(1)
    : 0;
  const commentedCount = feedbacks.filter((fb) => fb.message).length;
  const ratedCount = feedbacks.filter((fb) => fb.rating).length;

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Summary Cards - Moved to the top */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Total Feedbacks</h6>
                  <h2 className="mb-0">{totalFeedbacks}</h2>
                </div>
                <i className="mdi mdi-comment-text-outline" style={{ fontSize: "3rem", opacity: 0.3 }}></i>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Average Rating</h6>
                  <h2 className="mb-0">{averageRating}/5</h2>
                </div>
                <i className="mdi mdi-star" style={{ fontSize: "3rem", opacity: 0.3 }}></i>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">With Comments</h6>
                  <h2 className="mb-0">{commentedCount}</h2>
                </div>
                <i className="mdi mdi-message-text" style={{ fontSize: "3rem", opacity: 0.3 }}></i>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">With Ratings</h6>
                  <h2 className="mb-0">{ratedCount}</h2>
                </div>
                <i className="mdi mdi-star-circle" style={{ fontSize: "3rem", opacity: 0.3 }}></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-12 d-flex justify-content-between align-items-center">
          <div>
            <h2 className="text-dark font-weight-bold">Feedbacks</h2>
            <p className="text-muted">Manage user feedback and reviews</p>
          </div>
          <button 
            className="btn btn-outline-primary" 
            onClick={handleRefresh}
            disabled={loading}
          >
            <i className="mdi mdi-refresh mr-2"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="btn-group" role="group">
            <button
              className={`btn ${filter === "all" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setFilter("all")}
            >
              All ({totalFeedbacks})
            </button>
            <button
              className={`btn ${filter === "rated" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setFilter("rated")}
            >
              With Rating ({ratedCount})
            </button>
            <button
              className={`btn ${filter === "commented" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setFilter("commented")}
            >
              With Comments ({commentedCount})
            </button>
          </div>
        </div>
        <div className="col-md-6">
          <div className="input-group">
            <div className="input-group-prepend">
              <span className="input-group-text">
                <i className="mdi mdi-magnify"></i>
              </span>
            </div>
            <input
              type="text"
              className="form-control"
              placeholder="Search by user, email, expo or message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <div className="input-group-append">
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setSearchTerm("")}
                >
                  <i className="mdi mdi-close"></i>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Table */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>User</th>
                      <th>Expo Event</th>
                      <th>Rating</th>
                      <th>Message</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFeedbacks.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-4">
                          {searchTerm ? "No feedbacks match your search" : "No feedbacks found"}
                        </td>
                      </tr>
                    ) : (
                      filteredFeedbacks.map((feedback, index) => (
                        <tr key={feedback._id}>
                          <td>{index + 1}</td>
                          <td>
                            {feedback.user ? (
                              <div>
                                <strong>{feedback.user.name || "N/A"}</strong>
                                <br />
                                <small className="text-muted">
                                  <i className="mdi mdi-email-outline mr-1"></i>
                                  {feedback.user.email || "No email"}
                                </small>
                              </div>
                            ) : (
                              <span className="text-muted">
                                <i className="mdi mdi-account-off mr-1"></i>
                                Anonymous
                              </span>
                            )}
                          </td>
                          <td>
                            {feedback.expo ? (
                              <div>
                                <strong>{feedback.expo.title || feedback.expo.name || "N/A"}</strong>
                                {feedback.expo.location && (
                                  <>
                                    <br />
                                    <small className="text-muted">
                                      <i className="mdi mdi-map-marker mr-1"></i>
                                      {feedback.expo.location}
                                    </small>
                                  </>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted">
                                <i className="mdi mdi-calendar-remove mr-1"></i>
                                General Feedback
                              </span>
                            )}
                          </td>
                          <td>
                            {feedback.rating ? (
                              <div>
                                <span className="text-warning" style={{ fontSize: "1.2rem" }}>
                                  {getStarRating(feedback.rating)}
                                </span>
                                <br />
                                <small className="text-muted">({feedback.rating}/5)</small>
                              </div>
                            ) : (
                              <span className="text-muted">
                                <i className="mdi mdi-star-outline mr-1"></i>
                                No rating
                              </span>
                            )}
                          </td>
                          <td>
                            <div style={{ maxWidth: "250px" }}>
                              {feedback.message ? (
                                <p className="mb-0 text-wrap">
                                  <i className="mdi mdi-format-quote-open mr-1 text-muted"></i>
                                  {feedback.message}
                                </p>
                              ) : (
                                <span className="text-muted">
                                  <i className="mdi mdi-comment-remove mr-1"></i>
                                  No message
                                </span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div>
                              <i className="mdi mdi-clock-outline mr-1 text-muted"></i>
                              {formatDate(feedback.createdAt)}
                            </div>
                          </td>
                          <td>
                            <button
                              onClick={() => handleDelete(feedback._id)}
                              disabled={deletingId === feedback._id}
                              className="btn btn-sm btn-danger"
                              style={{ 
                                backgroundColor: "#dc3545", 
                                borderColor: "#dc3545",
                                color: "white",
                                fontWeight: "bold"
                              }}
                              title="Delete feedback"
                            >
                              {deletingId === feedback._id ? (
                                <>
                                  <span className="spinner-border spinner-border-sm mr-1" role="status" aria-hidden="true"></span>
                                  Deleting...
                                </>
                              ) : (
                                <>
                                  <i className="mdi mdi-delete mr-1"></i>
                                  Delete
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Table Footer with Count */}
              <div className="mt-3 text-muted">
                Showing {filteredFeedbacks.length} of {totalFeedbacks} feedbacks
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ShowFeedback;