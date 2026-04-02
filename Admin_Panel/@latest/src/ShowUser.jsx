import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

function ShowUser() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("");

  const token = localStorage.getItem("adminToken");

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:3000/api/user/list", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log("Users fetched:", response.data);
      setUsers(response.data.data || []);
      setError(null);
    } catch (error) {
      console.error("Error fetching users:", error);
      setError("Failed to load users. Please try again.");
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  // Delete user
  const handleDelete = async (id, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      try {
        await axios.delete(`http://localhost:3000/api/user/delete/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        toast.success(`User "${userName}" deleted successfully!`);
        // Refresh the list
        fetchUsers();
      } catch (error) {
        console.error("Error deleting user:", error);
        toast.error(error.response?.data?.message || "Failed to delete user");
      }
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search term and role
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      searchTerm === "" ||
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = 
      selectedRole === "" || 
      user.role === selectedRole;
    
    return matchesSearch && matchesRole;
  });

  // Get role badge color
  const getRoleBadge = (role) => {
    switch(role) {
      case 'admin':
        return 'badge-danger';
      case 'exhibitor':
        return 'badge-warning';
      case 'attendee':
        return 'badge-info';
      default:
        return 'badge-secondary';
    }
  };

  // Get role icon
  const getRoleIcon = (role) => {
    switch(role) {
      case 'admin':
        return 'mdi-shield-account';
      case 'exhibitor':
        return 'mdi-domain';
      case 'attendee':
        return 'mdi-account';
      default:
        return 'mdi-account';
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
              <h4 className="card-title">User Management</h4>
              <p className="card-description">
                View and manage all registered users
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
                <div className="col-md-6 mb-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by name, email or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="col-md-4 mb-2">
                  <select
                    className="form-control"
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  >
                    <option value="">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="exhibitor">Exhibitor</option>
                    <option value="attendee">Attendee</option>
                  </select>
                </div>
                <div className="col-md-2 mb-2">
                  <button
                    className="btn btn-secondary btn-block"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedRole("");
                    }}
                  >
                    Clear Filters
                  </button>
                </div>
              </div>

              {/* Statistics Cards - Only 3 boxes */}
              <div className="row mb-4">
                <div className="col-md-4">
                  <div className="card bg-primary text-white">
                    <div className="card-body">
                      <h5 className="card-title">Total Users</h5>
                      <h2 className="mb-0">{users.length}</h2>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card bg-warning text-white">
                    <div className="card-body">
                      <h5 className="card-title">Exhibitors</h5>
                      <h2 className="mb-0">
                        {users.filter(u => u.role === 'exhibitor').length}
                      </h2>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card bg-info text-white">
                    <div className="card-body">
                      <h5 className="card-title">Attendees</h5>
                      <h2 className="mb-0">
                        {users.filter(u => u.role === 'attendee').length}
                      </h2>
                    </div>
                  </div>
                </div>
              </div>

              {/* Users Table */}
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>S.No</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Joined Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-4">
                          No users found
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user, index) => (
                        <tr key={user._id}>
                          <td>{index + 1}</td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="mr-2">
                                <i className={`mdi ${getRoleIcon(user.role)} text-primary`}></i>
                              </div>
                              <strong>{user.name || 'N/A'}</strong>
                            </div>
                          </td>
                          <td>{user.email}</td>
                          <td>{user.phone || 'N/A'}</td>
                          <td>
                            <span className={`badge ${getRoleBadge(user.role)}`}>
                              {user.role?.toUpperCase() || 'ATTENDEE'}
                            </span>
                          </td>
                          <td>
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            }) : 'N/A'}
                          </td>
                          <td>
                            {user.role !== 'admin' ? (
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(user._id, user.name)}
                                title="Delete User"
                              >
                                <i className="mdi mdi-delete"></i> Delete
                              </button>
                            ) : (
                              <button
                                className="btn btn-secondary btn-sm"
                                disabled
                                title="Cannot delete admin users"
                              >
                                <i className="mdi mdi-lock"></i> Protected
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Export Button */}
              {filteredUsers.length > 0 && (
                <div className="mt-3 text-right">
                  <button
                    className="btn btn-success"
                    onClick={() => {
                      // Export to CSV functionality
                      const headers = ['Name', 'Email', 'Phone', 'Role', 'Joined Date'];
                      const csvData = filteredUsers.map(user => [
                        user.name || 'N/A',
                        user.email || 'N/A',
                        user.phone || 'N/A',
                        user.role?.toUpperCase() || 'ATTENDEE',
                        user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'
                      ]);
                      
                      const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
                      const blob = new Blob([csvContent], { type: 'text/csv' });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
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

export default ShowUser;