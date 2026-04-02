import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

function ShowRegistration() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExpo, setSelectedExpo] = useState("");
  const [selectedTicketType, setSelectedTicketType] = useState("");
  const [expos, setExpos] = useState([]);

  const token = localStorage.getItem("adminToken");

  // Fetch all registrations
  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:3000/api/registration/list", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log("Registrations fetched:", response.data);
      setRegistrations(response.data.data || []);
      setError(null);
    } catch (error) {
      console.error("Error fetching registrations:", error);
      setError("Failed to load registrations. Please try again.");
      toast.error("Failed to load registrations");
    } finally {
      setLoading(false);
    }
  };

  // Fetch expos for filter
  const fetchExpos = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/expo/list", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setExpos(response.data.data || []);
    } catch (error) {
      console.error("Error fetching expos:", error);
    }
  };

  // Delete registration
  const handleDelete = async (id, attendeeName, expoTitle) => {
    if (window.confirm(`Are you sure you want to delete registration for ${attendeeName} from ${expoTitle}?`)) {
      try {
        await axios.delete(`http://localhost:3000/api/registration/delete/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        toast.success(`Registration deleted successfully!`);
        // Refresh the list
        fetchRegistrations();
      } catch (error) {
        console.error("Error deleting registration:", error);
        toast.error(error.response?.data?.message || "Failed to delete registration");
      }
    }
  };

  useEffect(() => {
    fetchRegistrations();
    fetchExpos();
  }, []);

  // Filter registrations based on search term, expo, and ticket type
  const filteredRegistrations = registrations.filter(reg => {
    const matchesSearch = 
      searchTerm === "" ||
      (reg.attendee?.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (reg.attendee?.email?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (reg.ticketId?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesExpo = 
      selectedExpo === "" || 
      reg.expo?._id === selectedExpo;
    
    const matchesTicketType = 
      selectedTicketType === "" || 
      reg.ticketType === selectedTicketType;
    
    return matchesSearch && matchesExpo && matchesTicketType;
  });

  // Get ticket type badge color
  const getTicketTypeBadge = (ticketType) => {
    switch(ticketType) {
      case 'vip':
        return 'badge-warning';
      case 'group':
        return 'badge-success';
      default:
        return 'badge-info';
    }
  };

  // Get ticket type display name
  const getTicketTypeName = (ticketType) => {
    switch(ticketType) {
      case 'vip':
        return 'VIP Pass';
      case 'group':
        return 'Group Pass';
      default:
        return 'Standard Pass';
    }
  };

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
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Registration Management</h4>
              <p className="card-description">
                View and manage all event registrations
              </p>
            </div>
            <div className="card-body">
              {/* Error Message */}
              {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                  <strong>Error!</strong> {error}
                  <button type="button" className="close" data-dismiss="alert" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                  </button>
                </div>
              )}

              {/* Filters */}
              <div className="row mb-4">
                <div className="col-md-4 mb-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by name, email or ticket ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="col-md-3 mb-2">
                  <select
                    className="form-control"
                    value={selectedExpo}
                    onChange={(e) => setSelectedExpo(e.target.value)}
                  >
                    <option value="">All Expos</option>
                    {expos.map(expo => (
                      <option key={expo._id} value={expo._id}>
                        {expo.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 mb-2">
                  <select
                    className="form-control"
                    value={selectedTicketType}
                    onChange={(e) => setSelectedTicketType(e.target.value)}
                  >
                    <option value="">All Ticket Types</option>
                    <option value="standard">Standard Pass</option>
                    <option value="vip">VIP Pass</option>
                    <option value="group">Group Pass</option>
                  </select>
                </div>
                <div className="col-md-2 mb-2">
                  <button
                    className="btn btn-secondary btn-block"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedExpo("");
                      setSelectedTicketType("");
                    }}
                  >
                    Clear Filters
                  </button>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="row mb-4">
                <div className="col-md-3">
                  <div className="card bg-primary text-white">
                    <div className="card-body">
                      <h5 className="card-title">Total Registrations</h5>
                      <h2 className="mb-0">{registrations.length}</h2>
                    </div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="card bg-warning text-white">
                    <div className="card-body">
                      <h5 className="card-title">VIP Passes</h5>
                      <h2 className="mb-0">
                        {registrations.filter(r => r.ticketType === 'vip').length}
                      </h2>
                    </div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="card bg-success text-white">
                    <div className="card-body">
                      <h5 className="card-title">Group Passes</h5>
                      <h2 className="mb-0">
                        {registrations.filter(r => r.ticketType === 'group').length}
                      </h2>
                    </div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="card bg-info text-white">
                    <div className="card-body">
                      <h5 className="card-title">Standard Passes</h5>
                      <h2 className="mb-0">
                        {registrations.filter(r => r.ticketType === 'standard' || !r.ticketType).length}
                      </h2>
                    </div>
                  </div>
                </div>
              </div>

              {/* Registrations Table */}
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>S.No</th>
                      <th>Ticket ID</th>
                      <th>Attendee Name</th>
                      <th>Email</th>
                      <th>Expo Title</th>
                      <th>Ticket Type</th>
                      <th>Price</th>
                      <th>Registration Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRegistrations.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="text-center text-muted py-4">
                          No registrations found
                        </td>
                      </tr>
                    ) : (
                      filteredRegistrations.map((reg, index) => (
                        <tr key={reg._id}>
                          <td>{index + 1}</td>
                          <td>
                            <span className="font-weight-bold text-primary">
                              {reg.ticketId || 'N/A'}
                            </span>
                          </td>
                          <td>
                            <strong>{reg.attendee?.name || 'N/A'}</strong>
                          </td>
                          <td>{reg.attendee?.email || 'N/A'}</td>
                          <td>
                            <Link to={`/edit-expo/${reg.expo?._id}`} className="text-decoration-none">
                              {reg.expo?.title || 'N/A'}
                            </Link>
                          </td>
                          <td>
                            <span className={`badge ${getTicketTypeBadge(reg.ticketType)}`}>
                              {reg.ticketName || getTicketTypeName(reg.ticketType)}
                            </span>
                          </td>
                          <td>
                            <span className="text-success font-weight-bold">
                              ${reg.ticketPrice || (reg.ticketType === 'vip' ? 299 : reg.ticketType === 'group' ? 99 : 149)}
                            </span>
                          </td>
                          <td>
                            {reg.registeredAt ? new Date(reg.registeredAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            }) : 'N/A'}
                          </td>
                          <td>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(reg._id, reg.attendee?.name, reg.expo?.title)}
                              title="Delete Registration"
                            >
                              <i className="mdi mdi-delete"></i> Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Export Button */}
              {filteredRegistrations.length > 0 && (
                <div className="mt-3 text-right">
                  <button
                    className="btn btn-success"
                    onClick={() => {
                      // Export to CSV functionality
                      const headers = ['Ticket ID', 'Attendee Name', 'Email', 'Expo Title', 'Ticket Type', 'Price', 'Registration Date'];
                      const csvData = filteredRegistrations.map(reg => [
                        reg.ticketId || 'N/A',
                        reg.attendee?.name || 'N/A',
                        reg.attendee?.email || 'N/A',
                        reg.expo?.title || 'N/A',
                        reg.ticketName || getTicketTypeName(reg.ticketType),
                        `$${reg.ticketPrice || (reg.ticketType === 'vip' ? 299 : reg.ticketType === 'group' ? 99 : 149)}`,
                        reg.registeredAt ? new Date(reg.registeredAt).toLocaleDateString() : 'N/A'
                      ]);
                      
                      const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
                      const blob = new Blob([csvContent], { type: 'text/csv' });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `registrations_${new Date().toISOString().split('T')[0]}.csv`;
                      a.click();
                      window.URL.revokeObjectURL(url);
                      toast.success("Export started!");
                    }}
                  >
                    <i className="mdi mdi-download"></i> Export to CSV
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShowRegistration;