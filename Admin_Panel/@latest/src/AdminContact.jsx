/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './assets/AdminContact.css';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function AdminContact() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [emailStatus, setEmailStatus] = useState({ sending: false, sent: false });
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [userTypeFilter, setUserTypeFilter] = useState('all'); // all, exhibitor, attendee
  const [searchTerm, setSearchTerm] = useState('');
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    exhibitor: 0,
    attendee: 0
  });

  // Fetch contacts on component mount
  useEffect(() => {
    fetchContacts();
  }, []);

  // Update stats whenever contacts change
  useEffect(() => {
    calculateStats();
  }, [contacts]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await axios.get(`${API_BASE}/contact2/list`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        }
      });
      setContacts(response.data.data);
    } catch (error) {
      showNotification('error', 'Failed to fetch contacts');
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const newStats = {
      total: contacts.length,
      new: contacts.filter(c => c.status === 'new').length,
      exhibitor: contacts.filter(c => c.userRole === 'exhibitor').length,
      attendee: contacts.filter(c => c.userRole === 'attendee').length
    };
    setStats(newStats);
  };

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 5000);
  };

  const handleContactClick = async (contact) => {
    setSelectedContact(contact);
    setReplyMessage('');
    setEmailStatus({ sending: false, sent: false });
    
    // Mark as read if it's new
    if (contact.status === 'new') {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        await axios.put(`${API_BASE}/contact2/update/${contact._id}`, 
          { status: 'read' },
          {
            headers: {
              'Authorization': token ? `Bearer ${token}` : ''
            }
          }
        );
        
        // Update local state
        setContacts(contacts.map(c => 
          c._id === contact._id ? { ...c, status: 'read' } : c
        ));
        setSelectedContact({ ...contact, status: 'read' });
      } catch (error) {
        console.error('Error updating contact status:', error);
      }
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) {
      showNotification('error', 'Please enter a reply message');
      return;
    }

    setSendingReply(true);
    setEmailStatus({ sending: true, sent: false });

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const adminUser = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user'));
      
      await axios.put(`${API_BASE}/contact2/update/${selectedContact._id}`, 
        { 
          status: 'replied',
          reply: replyMessage,
          repliedAt: new Date(),
          repliedBy: adminUser?._id || null
        },
        {
          headers: {
            'Authorization': token ? `Bearer ${token}` : ''
          }
        }
      );

      // Update local state
      setContacts(contacts.map(c => 
        c._id === selectedContact._id ? { 
          ...c, 
          status: 'replied',
          reply: replyMessage,
          repliedAt: new Date()
        } : c
      ));
      setSelectedContact({ 
        ...selectedContact, 
        status: 'replied',
        reply: replyMessage,
        repliedAt: new Date()
      });
      
      setEmailStatus({ sending: false, sent: true });
      showNotification('success', `Reply sent successfully to ${selectedContact.email}`);
      setReplyMessage('');
      
    } catch (error) {
      setEmailStatus({ sending: false, sent: false });
      showNotification('error', 'Failed to send reply');
      console.error('Error sending reply:', error);
    } finally {
      setSendingReply(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await axios.delete(`${API_BASE}/contact2/delete/${id}`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        }
      });

      setContacts(contacts.filter(c => c._id !== id));
      if (selectedContact && selectedContact._id === id) {
        setSelectedContact(null);
      }
      
      showNotification('success', 'Message deleted successfully');
    } catch (error) {
      showNotification('error', 'Failed to delete message');
      console.error('Error deleting message:', error);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await axios.put(`${API_BASE}/contact2/update/${id}`, 
        { status: 'read' },
        {
          headers: {
            'Authorization': token ? `Bearer ${token}` : ''
          }
        }
      );

      setContacts(contacts.map(c => 
        c._id === id ? { ...c, status: 'read' } : c
      ));
      
      if (selectedContact && selectedContact._id === id) {
        setSelectedContact({ ...selectedContact, status: 'read' });
      }
      
      showNotification('success', 'Message marked as read');
    } catch (error) {
      showNotification('error', 'Failed to update message');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'new': return 'status-badge status-new';
      case 'read': return 'status-badge status-read';
      case 'replied': return 'status-badge status-replied';
      default: return 'status-badge';
    }
  };

  const getUserTypeBadgeClass = (role) => {
    switch(role) {
      case 'exhibitor': return 'user-type-badge exhibitor-badge';
      case 'attendee': return 'user-type-badge attendee-badge';
      default: return 'user-type-badge';
    }
  };

  const getUserTypeIcon = (role) => {
    switch(role) {
      case 'exhibitor': return 'fa-briefcase';
      case 'attendee': return 'fa-user';
      default: return 'fa-user-circle';
    }
  };

  const filteredContacts = contacts
    .filter(contact => statusFilter === 'all' || contact.status === statusFilter)
    .filter(contact => {
      if (userTypeFilter === 'all') return true;
      return contact.userRole === userTypeFilter;
    })
    .filter(contact => 
      searchTerm === '' || 
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (contact.phone && contact.phone.includes(searchTerm))
    );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  return (
    <div className="admin-contact-container">
      {/* Header */}
      <div className="admin-header">
        <div className="header-left">
          <h1>Contact Messages</h1>
          <div className="header-stats">
            <span className="stat-item">
              <i className="fa fa-envelope"></i> Total: {stats.total}
            </span>
            <span className="stat-item new">
              <i className="fa fa-exclamation-circle"></i> New: {stats.new}
            </span>
          </div>
        </div>
        <div className="header-actions">
          <button onClick={fetchContacts} className="refresh-btn" disabled={loading}>
            <i className={`fa ${loading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
            {loading ? ' Refreshing...' : ' Refresh'}
          </button>
        </div>
      </div>

      {/* Notification */}
      {notification.show && (
        <div className={`notification notification-${notification.type}`}>
          <i className={`fa ${notification.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          {notification.message}
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="stat-card total" onClick={() => setUserTypeFilter('all')}>
          <div className="stat-icon">
            <i className="fa fa-envelope-open-text"></i>
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Messages</span>
          </div>
        </div>
        
        <div className="stat-card exhibitor" onClick={() => setUserTypeFilter('exhibitor')}>
          <div className="stat-icon">
            <i className="fa fa-briefcase"></i>
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.exhibitor}</span>
            <span className="stat-label">Exhibitors</span>
          </div>
        </div>
        
        <div className="stat-card attendee" onClick={() => setUserTypeFilter('attendee')}>
          <div className="stat-icon">
            <i className="fa fa-users"></i>
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.attendee}</span>
            <span className="stat-label">Attendees</span>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="filter-group">
          <label>User Type:</label>
          <div className="user-type-filters">
            <button 
              className={`type-filter-btn ${userTypeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setUserTypeFilter('all')}
            >
              <i className="fa fa-globe"></i> All Users
            </button>
            <button 
              className={`type-filter-btn exhibitor ${userTypeFilter === 'exhibitor' ? 'active' : ''}`}
              onClick={() => setUserTypeFilter('exhibitor')}
            >
              <i className="fa fa-briefcase"></i> Exhibitors
            </button>
            <button 
              className={`type-filter-btn attendee ${userTypeFilter === 'attendee' ? 'active' : ''}`}
              onClick={() => setUserTypeFilter('attendee')}
            >
              <i className="fa fa-users"></i> Attendees
            </button>
          </div>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <div className="status-filters">
            <button 
              className={`status-filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All
            </button>
            <button 
              className={`status-filter-btn new ${statusFilter === 'new' ? 'active' : ''}`}
              onClick={() => setStatusFilter('new')}
            >
              New
            </button>
            <button 
              className={`status-filter-btn read ${statusFilter === 'read' ? 'active' : ''}`}
              onClick={() => setStatusFilter('read')}
            >
              Read
            </button>
            <button 
              className={`status-filter-btn replied ${statusFilter === 'replied' ? 'active' : ''}`}
              onClick={() => setStatusFilter('replied')}
            >
              Replied
            </button>
          </div>
        </div>

        <div className="search-box">
          <i className="fa fa-search search-icon"></i>
          <input
            type="text"
            placeholder="Search by name, email, or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              <i className="fa fa-times"></i>
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {/* Contacts List */}
        <div className="contacts-list">
          {loading ? (
            <div className="loading-state">
              <i className="fa fa-spinner fa-spin fa-3x"></i>
              <p>Loading messages...</p>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="empty-state">
              <i className="fa fa-envelope-open fa-4x"></i>
              <h3>No messages found</h3>
              <p>Try adjusting your filters or search criteria</p>
            </div>
          ) : (
            filteredContacts.map(contact => (
              <div
                key={contact._id}
                className={`contact-item ${selectedContact?._id === contact._id ? 'selected' : ''} ${contact.status === 'new' ? 'unread' : ''}`}
                onClick={() => handleContactClick(contact)}
              >
                <div className="contact-item-header">
                  <div className="contact-user-info">
                    <div className={`user-type-icon ${contact.userRole}`}>
                      <i className={`fa ${getUserTypeIcon(contact.userRole)}`}></i>
                    </div>
                    <div className="contact-name-section">
                      <h3>{contact.name}</h3>
                      <span className={getUserTypeBadgeClass(contact.userRole)}>
                        {contact.userRole === 'exhibitor' ? 'Exhibitor' : 'Attendee'}
                      </span>
                    </div>
                  </div>
                  <span className={getStatusBadgeClass(contact.status)}>
                    {contact.status}
                  </span>
                </div>
                
                <p className="contact-email">
                  <i className="fa fa-envelope"></i> {contact.email}
                </p>
                
                {contact.phone && (
                  <p className="contact-phone">
                    <i className="fa fa-phone"></i> {contact.phone}
                  </p>
                )}
                
                <p className="contact-preview">
                  {contact.message.substring(0, 80)}
                  {contact.message.length > 80 && '...'}
                </p>
                
                <div className="contact-meta">
                  <span className="contact-date">
                    <i className="fa fa-clock-o"></i> {formatDate(contact.createdAt)}
                  </span>
                  
                  {contact.status === 'new' && (
                    <button 
                      className="mark-read-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkAsRead(contact._id);
                      }}
                    >
                      <i className="fa fa-check"></i> Mark read
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Contact Detail and Reply */}
        <div className="contact-detail">
          {selectedContact ? (
            <div className="detail-content">
              <div className="detail-header">
                <div className="detail-title">
                  <h2>Message Details</h2>
                  <span className={getStatusBadgeClass(selectedContact.status)}>
                    {selectedContact.status}
                  </span>
                </div>
                <button 
                  onClick={() => handleDelete(selectedContact._id)}
                  className="delete-btn"
                  title="Delete Message"
                >
                  <i className="fa fa-trash"></i>
                </button>
              </div>

              <div className="user-profile-card">
                <div className="user-profile-header">
                  <div className={`user-type-large ${selectedContact.userRole}`}>
                    <i className={`fa ${getUserTypeIcon(selectedContact.userRole)}`}></i>
                  </div>
                  <div className="user-profile-title">
                    <h3>{selectedContact.name}</h3>
                    <span className={getUserTypeBadgeClass(selectedContact.userRole)}>
                      {selectedContact.userRole === 'exhibitor' ? 'Exhibitor' : 'Attendee'}
                    </span>
                  </div>
                </div>

                <div className="user-contact-info">
                  <div className="info-item">
                    <i className="fa fa-envelope"></i>
                    <div>
                      <label>Email</label>
                      <a href={`mailto:${selectedContact.email}`}>{selectedContact.email}</a>
                    </div>
                  </div>
                  
                  {selectedContact.phone && (
                    <div className="info-item">
                      <i className="fa fa-phone"></i>
                      <div>
                        <label>Phone</label>
                        <a href={`tel:${selectedContact.phone}`}>{selectedContact.phone}</a>
                      </div>
                    </div>
                  )}
                  
                  <div className="info-item">
                    <i className="fa fa-calendar"></i>
                    <div>
                      <label>Received</label>
                      <span>{new Date(selectedContact.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  {selectedContact.userId && (
                    <div className="info-item">
                      <i className="fa fa-id-card"></i>
                      <div>
                        <label>User ID</label>
                        <span className="user-id">{selectedContact.userId}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="message-content-card">
                <h3>
                  <i className="fa fa-comment"></i> Message
                </h3>
                <div className="message-body">
                  {selectedContact.message}
                </div>
              </div>

              {selectedContact.reply && (
                <div className="reply-history-card">
                  <h3>
                    <i className="fa fa-reply"></i> Previous Reply
                  </h3>
                  <div className="reply-body">
                    <p>{selectedContact.reply}</p>
                    <div className="reply-meta">
                      <span>
                        <i className="fa fa-clock-o"></i> 
                        {selectedContact.repliedAt && formatDate(selectedContact.repliedAt)}
                      </span>
                      <span style={{ marginLeft: '15px' }}>
                        <i className="fa fa-envelope"></i> 
                        Email sent to {selectedContact.email}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleReply} className="reply-form-card">
                <h3>
                  <i className="fa fa-pencil"></i> 
                  Reply to {selectedContact.name}
                </h3>
                
                {/* Email Info Bar */}
                <div className="email-info-bar" style={{
                  backgroundColor: '#e8f4fd',
                  padding: '10px 15px',
                  borderRadius: '5px',
                  marginBottom: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '14px',
                  borderLeft: '4px solid #007bff'
                }}>
                  <i className="fa fa-envelope" style={{ color: '#007bff' }}></i>
                  <span>Reply will be sent as an email to: <strong>{selectedContact.email}</strong></span>
                </div>

                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Type your reply here... (This will be sent as an email)"
                  rows="5"
                  disabled={sendingReply}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                ></textarea>
                
                {/* Email Status Indicator */}
                {emailStatus.sent && (
                  <div className="email-sent-indicator" style={{
                    marginTop: '10px',
                    padding: '10px',
                    backgroundColor: '#d4edda',
                    color: '#155724',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    animation: 'slideIn 0.3s ease'
                  }}>
                    <i className="fa fa-check-circle"></i>
                    <span>Email sent successfully to {selectedContact.email}</span>
                  </div>
                )}

                {emailStatus.sending && (
                  <div className="email-sending-indicator" style={{
                    marginTop: '10px',
                    padding: '10px',
                    backgroundColor: '#fff3cd',
                    color: '#856404',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    animation: 'slideIn 0.3s ease'
                  }}>
                    <i className="fa fa-spinner fa-spin"></i>
                    <span>Sending email to {selectedContact.email}...</span>
                  </div>
                )}

                <div className="reply-actions" style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '15px'
                }}>
                  <div className="email-note" style={{ fontSize: '12px', color: '#666' }}>
                    <i className="fa fa-info-circle"></i> 
                    Reply will be sent via email
                  </div>
                  <button 
                    type="submit" 
                    className="send-reply-btn"
                    disabled={sendingReply || !replyMessage.trim()}
                    style={{
                      padding: '10px 25px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: sendingReply || !replyMessage.trim() ? 'not-allowed' : 'pointer',
                      opacity: sendingReply || !replyMessage.trim() ? 0.6 : 1,
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    {sendingReply ? (
                      <><i className="fa fa-spinner fa-spin"></i> Sending Email...</>
                    ) : (
                      <><i className="fa fa-paper-plane"></i> Send Reply via Email</>
                    )}
                  </button>
                </div>
              </form>

              {/* Quick Actions */}
              <div className="quick-actions" style={{
                marginTop: '20px',
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '5px',
                display: 'flex',
                gap: '10px',
                justifyContent: 'flex-end'
              }}>
                <a 
                  href={`mailto:${selectedContact.email}?subject=Re: Your message to EventSphere&body=Dear ${selectedContact.name},%0D%0A%0D%0A${replyMessage || '[Type your reply here]'}%0D%0A%0D%0A---%0D%0AOriginal Message:%0D%0A${selectedContact.message}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="quick-action-btn"
                  style={{
                    padding: '8px 15px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '3px',
                    fontSize: '13px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <i className="fa fa-external-link"></i> Open in Gmail
                </a>
              </div>
            </div>
          ) : (
            <div className="no-contact-selected">
              <div className="empty-icon">
                <i className="fa fa-comments"></i>
              </div>
              <h3>No Message Selected</h3>
              <p>Select a message from the list to view details and reply</p>
            </div>
          )}
        </div>
      </div>

      {/* Add animation keyframes */}
      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateY(-10px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

export default AdminContact;