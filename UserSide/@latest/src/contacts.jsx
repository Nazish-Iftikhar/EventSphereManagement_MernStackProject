// contact.jsx
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './assets/contacts.css';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ========== HELPERS ==========
function getUser() {
  try {
    const localUser = localStorage.getItem("user");
    if (localUser) {
      return JSON.parse(localUser);
    }
    const sessionUser = sessionStorage.getItem("user");
    if (sessionUser) {
      return JSON.parse(sessionUser);
    }
    return null;
  } catch (error) {
    console.error("Error parsing user:", error);
    return null;
  }
}

function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
}

function formatTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString();
}

// ========== FILTER OPTIONS COMPONENT ==========
const FilterOptions = ({ filters, onFilterChange, onClearFilters, exhibitors }) => {
  // Extract all unique categories, products, and expos
  const categories = useMemo(() => {
    const cats = new Set();
    exhibitors.forEach(ex => {
      if (ex.category) cats.add(ex.category);
      // Also check products for categories
      ex.products?.forEach(p => {
        if (p.includes(':')) {
          const [cat] = p.split(':');
          cats.add(cat.trim());
        }
      });
    });
    return Array.from(cats).sort();
  }, [exhibitors]);

  const allProducts = useMemo(() => {
    const prods = new Set();
    exhibitors.forEach(ex => {
      ex.products?.forEach(p => {
        const product = p.includes(':') ? p.split(':')[1].trim() : p;
        prods.add(product);
      });
    });
    return Array.from(prods).sort();
  }, [exhibitors]);

  const companies = useMemo(() => {
    return exhibitors.map(ex => ex.companyName).sort();
  }, [exhibitors]);

  const expos = useMemo(() => {
    const expoSet = new Set();
    exhibitors.forEach(ex => {
      if (ex.expo?.title) expoSet.add(ex.expo.title);
    });
    return Array.from(expoSet).sort();
  }, [exhibitors]);

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h4><i className="fa fa-filter" /> Filter Exhibitors</h4>
        <button className="clear-filters-btn" onClick={onClearFilters}>
          <i className="fa fa-times" /> Clear All
        </button>
      </div>

      <div className="filter-grid">
        {/* Search by Company */}
        <div className="filter-group">
          <label><i className="fa fa-building" /> Company</label>
          <select
            value={filters.company}
            onChange={(e) => onFilterChange('company', e.target.value)}
            className="filter-select"
          >
            <option value="">All Companies</option>
            {companies.map(company => (
              <option key={company} value={company}>{company}</option>
            ))}
          </select>
        </div>

        {/* Search by Category */}
        <div className="filter-group">
          <label><i className="fa fa-tag" /> Category</label>
          <select
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Search by Product */}
        <div className="filter-group">
          <label><i className="fa fa-cube" /> Product/Service</label>
          <select
            value={filters.product}
            onChange={(e) => onFilterChange('product', e.target.value)}
            className="filter-select"
          >
            <option value="">All Products</option>
            {allProducts.map(prod => (
              <option key={prod} value={prod}>{prod}</option>
            ))}
          </select>
        </div>

        {/* Search by Expo */}
        <div className="filter-group">
          <label><i className="fa fa-calendar" /> Expo Event</label>
          <select
            value={filters.expo}
            onChange={(e) => onFilterChange('expo', e.target.value)}
            className="filter-select"
          >
            <option value="">All Expos</option>
            {expos.map(expo => (
              <option key={expo} value={expo}>{expo}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filters Display */}
      {(filters.company || filters.category || filters.product || filters.expo) && (
        <div className="active-filters">
          <span className="active-filters-label">Active Filters:</span>
          {filters.company && (
            <span className="filter-tag">
              Company: {filters.company}
              <button onClick={() => onFilterChange('company', '')}>×</button>
            </span>
          )}
          {filters.category && (
            <span className="filter-tag">
              Category: {filters.category}
              <button onClick={() => onFilterChange('category', '')}>×</button>
            </span>
          )}
          {filters.product && (
            <span className="filter-tag">
              Product: {filters.product}
              <button onClick={() => onFilterChange('product', '')}>×</button>
            </span>
          )}
          {filters.expo && (
            <span className="filter-tag">
              Expo: {filters.expo}
              <button onClick={() => onFilterChange('expo', '')}>×</button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// ========== EXHIBITOR CARD COMPONENT ==========
const ExhibitorCard = ({ exhibitor, isSelected, onSelect, onMessage }) => {
  // Parse products to extract categories
  const productsByCategory = useMemo(() => {
    const categorized = {};
    exhibitor.products?.forEach(p => {
      if (p.includes(':')) {
        const [category, product] = p.split(':').map(s => s.trim());
        if (!categorized[category]) categorized[category] = [];
        categorized[category].push(product);
      } else {
        if (!categorized['General']) categorized['General'] = [];
        categorized['General'].push(p);
      }
    });
    return categorized;
  }, [exhibitor]);

  return (
    <div 
      className={`exhibitor-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(exhibitor)}
    >
      <div className="exhibitor-card-header">
        <div className="exhibitor-avatar">
          {exhibitor.logo ? (
            <img 
              src={exhibitor.logo.startsWith('http') ? exhibitor.logo : `http://localhost:3000/uploads/${exhibitor.logo}`} 
              alt={exhibitor.companyName}
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<div class="avatar-placeholder gradient-bg">' + (exhibitor.companyName?.charAt(0) || 'E') + '</div>';
              }}
            />
          ) : (
            <div className="avatar-placeholder gradient-bg">
              {exhibitor.companyName?.charAt(0) || 'E'}
            </div>
          )}
        </div>
        <div className="exhibitor-header-info">
          <h3 className="exhibitor-name">{exhibitor.companyName}</h3>
          {exhibitor.expo?.title && (
            <span className="exhibitor-expo">
              <i className="fa fa-calendar" /> {exhibitor.expo.title}
            </span>
          )}
        </div>
        <span className="exhibitor-status">
          <i className="fa fa-circle" /> Online
        </span>
      </div>

      <div className="exhibitor-card-body">
        <p className="exhibitor-description">
          {exhibitor.description || 'No description provided.'}
        </p>

        {/* Products by Category */}
        <div className="exhibitor-products">
          <h4><i className="fa fa-tags" /> Products & Services</h4>
          {Object.entries(productsByCategory).map(([category, products]) => (
            <div key={category} className="product-category">
              <span className="category-badge">{category}</span>
              <div className="product-tags">
                {products.map((product, idx) => (
                  <span key={idx} className="product-tag">{product}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Contact Info */}
        <div className="exhibitor-contact-info">
          {exhibitor.contactEmail && (
            <span><i className="fa fa-envelope" /> {exhibitor.contactEmail}</span>
          )}
          {exhibitor.contactPhone && (
            <span><i className="fa fa-phone" /> {exhibitor.contactPhone}</span>
          )}
        </div>
      </div>

      <div className="exhibitor-card-footer">
        <button 
          className="message-now-btn"
          onClick={(e) => {
            e.stopPropagation();
            onMessage(exhibitor);
          }}
        >
          <i className="fa fa-comment" /> Message Now
        </button>
      </div>
    </div>
  );
};

// ========== FULL SCREEN EXHIBITORS VIEW ==========
const FullScreenExhibitors = ({ 
  exhibitors, 
  loading, 
  error, 
  filters,
  onFilterChange,
  onClearFilters,
  onSelectExhibitor,
  onMessage,
  onClose,
  selectedExhibitor
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filter exhibitors based on search term
  const filteredExhibitors = useMemo(() => {
    return exhibitors.filter(exhibitor => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        exhibitor.companyName?.toLowerCase().includes(term) ||
        exhibitor.description?.toLowerCase().includes(term) ||
        exhibitor.products?.some(p => p.toLowerCase().includes(term)) ||
        exhibitor.contactEmail?.toLowerCase().includes(term)
      );
    });
  }, [exhibitors, searchTerm]);

  return (
    <div className="fullscreen-exhibitors">
      <div className="fullscreen-header">
        <div className="fullscreen-header-left">
          <button className="fullscreen-close-btn" onClick={onClose}>
            <i className="fa fa-arrow-left" />
          </button>
          <h2>Browse Exhibitors</h2>
        </div>
        
        <div className="fullscreen-search">
          <i className="fa fa-search" />
          <input
            type="text"
            placeholder="Search exhibitors by name, products, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="search-clear" onClick={() => setSearchTerm('')}>
              <i className="fa fa-times-circle" />
            </button>
          )}
        </div>
        
        <div className="fullscreen-stats">
          <span className="stats-badge">
            <i className="fa fa-users" /> {filteredExhibitors.length} Exhibitors
          </span>
          <span className="stats-badge">
            <i className="fa fa-filter" /> Active Filters: {
              Object.values(filters).filter(Boolean).length
            }
          </span>
        </div>
      </div>

      <div className="fullscreen-filters">
        <FilterOptions
          filters={filters}
          onFilterChange={onFilterChange}
          onClearFilters={onClearFilters}
          exhibitors={exhibitors}
        />
      </div>

      <div className="fullscreen-content">
        {loading ? (
          <div className="fullscreen-loader">
            <i className="fa fa-spinner fa-spin" />
            <p>Loading exhibitors...</p>
          </div>
        ) : error ? (
          <div className="fullscreen-error">
            <i className="fa fa-exclamation-circle" />
            <p>{error}</p>
            <button className="retry-btn" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        ) : filteredExhibitors.length === 0 ? (
          <div className="fullscreen-empty">
            <i className="fa fa-users" />
            <h3>No Exhibitors Found</h3>
            <p>
              {searchTerm 
                ? `No results match "${searchTerm}"`
                : Object.values(filters).some(Boolean)
                ? 'No exhibitors match your filter criteria'
                : 'No exhibitors available'}
            </p>
            {(searchTerm || Object.values(filters).some(Boolean)) && (
              <button 
                className="clear-all-btn"
                onClick={() => {
                  setSearchTerm('');
                  onClearFilters();
                }}
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="fullscreen-grid">
            {filteredExhibitors.map(exhibitor => (
              <ExhibitorCard
                key={exhibitor._id}
                exhibitor={exhibitor}
                isSelected={selectedExhibitor === exhibitor._id}
                onSelect={onSelectExhibitor}
                onMessage={onMessage}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ========== CONVERSATION ITEM COMPONENT ==========
const ConversationItem = ({ conversation, isSelected, onSelect, formatTime }) => {
  return (
    <div 
      className={`conversation-item ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(conversation)}
    >
      <div className="conversation-avatar">
        <div className="avatar-placeholder gradient-bg">
          {conversation.partner?.name?.charAt(0) || 
           conversation.partner?.email?.charAt(0) || 
           conversation.partnerId?.charAt(0) || 
           'U'}
        </div>
      </div>
      <div className="conversation-info">
        <div className="conversation-header">
          <h4>
            {conversation.partner?.name || 
             conversation.partner?.email || 
             `User ${conversation.partnerId?.substring(0, 6)}...`}
          </h4>
          <span className="message-time">{formatTime(conversation.lastMessage?.createdAt)}</span>
        </div>
        <div className="conversation-preview">
          <p className="last-message">
            {conversation.lastMessage?.message?.substring(0, 40)}
            {conversation.lastMessage?.message?.length > 40 ? '...' : ''}
          </p>
          {conversation.unreadCount > 0 && (
            <span className="unread-badge pulse-animation">{conversation.unreadCount}</span>
          )}
        </div>
        <span className="message-type-indicator">
          <i className={`fa fa-${conversation.lastMessage?.type === 'inquiry' ? 'question-circle' : 'handshake-o'}`} />
          {conversation.lastMessage?.type}
        </span>
      </div>
    </div>
  );
};

// ========== WELCOME SCREEN COMPONENT ==========
const WelcomeScreen = ({ exhibitorCount, conversationCount, unreadCount, onGetStarted, onFullScreen }) => {
  return (
    <div className="welcome-screen" style={{
      backgroundImage: 'url("https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80")'
    }}>
      <div className="welcome-content">
        <h1>Connect with Exhibitors</h1>
        
        <p className="welcome-description">
          Discover and connect with approved exhibitors. Filter by company, category, products, 
          or expo events to find the right partners for your business.
        </p>
        
        <div className="welcome-stats">
          <div className="stat-item">
            <span className="stat-number">{exhibitorCount}</span>
            <span className="stat-label">Exhibitors</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{conversationCount}</span>
            <span className="stat-label">Conversations</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{unreadCount}</span>
            <span className="stat-label">Unread</span>
          </div>
        </div>
        
        <div className="welcome-features">
          <div className="feature-chip">
            <i className="fa fa-filter" /> Filter by Category
          </div>
          <div className="feature-chip">
            <i className="fa fa-cube" /> Search Products
          </div>
          <div className="feature-chip">
            <i className="fa fa-building" /> Browse Companies
          </div>
          <div className="feature-chip">
            <i className="fa fa-calendar" /> Expo Events
          </div>
        </div>
        
        {exhibitorCount > 0 ? (
          <div className="welcome-actions">
            <button className="get-started-btn" onClick={onGetStarted}>
              <i className="fa fa-comments" /> Browse Exhibitors
            </button>
            <button className="fullscreen-view-btn" onClick={onFullScreen}>
              <i className="fa fa-expand" /> Full Screen View
            </button>
          </div>
        ) : (
          <div className="no-exhibitors-message">
            <i className="fa fa-info-circle" />
            <p>No approved exhibitors available yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ========== MAIN COMPONENT ==========
function Contacts() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Exhibitors state
  const [exhibitors, setExhibitors] = useState([]);
  const [loadingExhibitors, setLoadingExhibitors] = useState(false);
  const [exhibitorError, setExhibitorError] = useState("");
  
  // Filter state
  const [filters, setFilters] = useState({
    company: '',
    category: '',
    product: '',
    expo: ''
  });
  
  // Conversations state
  const [conversations, setConversations] = useState([]);
  const [selectedExhibitor, setSelectedExhibitor] = useState(null);
  const [selectedExhibitorData, setSelectedExhibitorData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  // Message input state
  const [newMessage, setNewMessage] = useState('');
  const [messageType, setMessageType] = useState('inquiry');
  const [sendingMessage, setSendingMessage] = useState(false);
  
  // UI state
  const [activeTab, setActiveTab] = useState('exhibitors');
  const [unreadCount, setUnreadCount] = useState(0);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [fullScreenMode, setFullScreenMode] = useState(false);
  
  // Refs
  const messagesEndRef = useRef(null);
  const prevMessagesLengthRef = useRef(0);

  // Helper to get user ID
  const getUserId = (userObj) => {
    if (!userObj) return null;
    return userObj._id || userObj.id || null;
  };

  // Helper to get exhibitor's user ID
  const getExhibitorUserId = (exhibitor) => {
    if (!exhibitor) return null;
    if (exhibitor.user) {
      if (typeof exhibitor.user === 'object') {
        return exhibitor.user._id || exhibitor.user.id;
      }
      return exhibitor.user;
    }
    return null;
  };

  // ========== AUTH CHECK ==========
  useEffect(() => {
    const checkAuth = () => {
      const currentUser = getUser();
      const token = getToken();
      
      if (!currentUser || !token) {
        navigate("/login");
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

  // ========== FETCH EXHIBITORS ==========
  const fetchExhibitors = useCallback(async () => {
    if (!user) return;
    
    setLoadingExhibitors(true);
    setExhibitorError("");
    
    try {
      const response = await axios.get(`${API_BASE}/exhibitor/list`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      const allExhibitors = response.data.data || response.data || [];
      const userId = getUserId(user);
      
      // Filter out current user and only include approved exhibitors
      const otherExhibitors = allExhibitors.filter(exhibitor => {
        const exhibitorUserId = getExhibitorUserId(exhibitor);
        const isNotCurrentUser = exhibitorUserId?.toString() !== userId?.toString();
        const isApproved = exhibitor.approved === true;
        return isNotCurrentUser && isApproved;
      });
      
      // Enrich exhibitor data with expo information
      const enrichedExhibitors = otherExhibitors.map(exhibitor => ({
        ...exhibitor,
        expoTitle: exhibitor.expo?.title || 'Unknown Expo'
      }));
      
      setExhibitors(enrichedExhibitors);
    } catch (error) {
      console.error("Error fetching exhibitors:", error);
      setExhibitorError("Failed to load exhibitors");
    } finally {
      setLoadingExhibitors(false);
    }
  }, [user]);

  // ========== FETCH CONVERSATIONS ==========
  const fetchConversations = useCallback(async () => {
    if (!user) return;
    
    try {
      const response = await axios.get(`${API_BASE}/contact/list`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      const allMessages = response.data.data || [];
      const userId = getUserId(user);
      
      // Filter messages where user is sender or receiver
      const userMessages = allMessages.filter(msg => {
        const senderId = msg.sender?._id || msg.sender;
        const receiverId = msg.receiver?._id || msg.receiver;
        return senderId === userId || receiverId === userId;
      });
      
      // Group messages by conversation partner
      const conversationMap = new Map();
      let unread = 0;
      
      userMessages.forEach(msg => {
        const senderId = msg.sender?._id || msg.sender;
        const receiverId = msg.receiver?._id || msg.receiver;
        
        const isUserSender = senderId === userId;
        const partnerId = isUserSender ? receiverId : senderId;
        const partner = isUserSender ? msg.receiver : msg.sender;
        
        if (!partnerId) return;
        
        if (!isUserSender && !msg.read) unread++;
        
        if (!conversationMap.has(partnerId)) {
          conversationMap.set(partnerId, {
            partnerId,
            partner,
            lastMessage: msg,
            unreadCount: (!isUserSender && !msg.read) ? 1 : 0,
            updatedAt: new Date(msg.createdAt)
          });
        } else {
          const existing = conversationMap.get(partnerId);
          const msgDate = new Date(msg.createdAt);
          if (msgDate > existing.updatedAt) {
            existing.lastMessage = msg;
            existing.updatedAt = msgDate;
          }
          if (!isUserSender && !msg.read) {
            existing.unreadCount += 1;
          }
        }
      });
      
      const conversationArray = Array.from(conversationMap.values())
        .sort((a, b) => b.updatedAt - a.updatedAt);
      
      setConversations(conversationArray);
      setUnreadCount(unread);
    } catch (error) {
      console.error("Error fetching conversations:", error);
    }
  }, [user]);

  // ========== FETCH MESSAGES ==========
  const fetchMessages = useCallback(async (partnerUserId) => {
    if (!user || !partnerUserId) return;
    
    setLoadingMessages(true);
    
    try {
      const userId = getUserId(user);
      const response = await axios.get(
        `${API_BASE}/contact/conversation/${userId}/${partnerUserId}`,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      
      const messages = response.data.data || [];
      setMessages(messages);
      prevMessagesLengthRef.current = messages.length;
      
      // Mark received messages as read
      messages.forEach(msg => {
        const receiverId = msg.receiver?._id || msg.receiver;
        if (receiverId === userId && !msg.read) {
          markAsRead(msg._id);
        }
      });
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoadingMessages(false);
    }
  }, [user]);

  // ========== MARK MESSAGE AS READ ==========
  const markAsRead = async (messageId) => {
    try {
      await axios.put(`${API_BASE}/contact/read/${messageId}`, {}, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      setMessages(prev => 
        prev.map(msg => msg._id === messageId ? { ...msg, read: true } : msg)
      );
      fetchConversations();
    } catch (error) {
      console.error("Error marking message as read:", error);
    }
  };

  // ========== SEND MESSAGE ==========
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedExhibitorData || !user) return;
    
    setSendingMessage(true);
    
    try {
      const receiverUserId = getExhibitorUserId(selectedExhibitorData);
      const senderUserId = getUserId(user);
      
      if (!receiverUserId) {
        alert("Cannot send message: Receiver information missing");
        return;
      }
      
      const messageData = {
        sender: senderUserId,
        receiver: receiverUserId,
        message: newMessage.trim(),
        type: messageType,
        read: false
      };
      
      const response = await axios.post(`${API_BASE}/contact/send`, messageData, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      setMessages(prev => [...prev, response.data.data]);
      setNewMessage('');
      fetchConversations();
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  };

  // ========== DELETE MESSAGE ==========
  const deleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;
    
    try {
      await axios.delete(`${API_BASE}/contact/delete/${messageId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      setMessages(prev => prev.filter(msg => msg._id !== messageId));
      fetchConversations();
    } catch (error) {
      console.error("Error deleting message:", error);
      alert("Failed to delete message");
    }
  };

  // ========== HANDLE EXHIBITOR SELECTION ==========
  const handleSelectExhibitor = (exhibitor) => {
    const exhibitorUserId = getExhibitorUserId(exhibitor);
    
    if (!exhibitorUserId) {
      alert("Cannot start conversation: Exhibitor information missing");
      return;
    }
    
    setSelectedExhibitor(exhibitor._id);
    setSelectedExhibitorData(exhibitor);
    setShowMobileChat(true);
    setFullScreenMode(false); // Exit full screen when opening chat
    fetchMessages(exhibitorUserId);
  };

  // ========== HANDLE CONVERSATION SELECTION ==========
  const handleSelectConversation = (conversation) => {
    const exhibitor = exhibitors.find(e => 
      getExhibitorUserId(e) === conversation.partnerId
    );
    
    if (exhibitor) {
      setSelectedExhibitor(exhibitor._id);
      setSelectedExhibitorData(exhibitor);
      fetchMessages(conversation.partnerId);
    } else {
      setSelectedExhibitorData(null);
      fetchMessages(conversation.partnerId);
    }
    setShowMobileChat(true);
  };

  // ========== HANDLE CLOSE CHAT ==========
  const handleCloseChat = () => {
    setSelectedExhibitor(null);
    setSelectedExhibitorData(null);
    setMessages([]);
    setShowMobileChat(false);
  };

  // ========== FILTER HANDLERS ==========
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      company: '',
      category: '',
      product: '',
      expo: ''
    });
  };

  // ========== FULL SCREEN HANDLERS ==========
  const handleFullScreen = () => {
    setFullScreenMode(true);
  };

  const handleCloseFullScreen = () => {
    setFullScreenMode(false);
  };

  // ========== FILTERED EXHIBITORS ==========
  const filteredExhibitors = useMemo(() => {
    return exhibitors.filter(exhibitor => {
      // Company filter
      if (filters.company && exhibitor.companyName !== filters.company) {
        return false;
      }
      
      // Category filter - check products for category
      if (filters.category) {
        const hasCategory = exhibitor.products?.some(p => 
          p.toLowerCase().includes(filters.category.toLowerCase()) ||
          (p.includes(':') && p.split(':')[0].trim().toLowerCase() === filters.category.toLowerCase())
        );
        if (!hasCategory) return false;
      }
      
      // Product filter
      if (filters.product) {
        const hasProduct = exhibitor.products?.some(p => {
          const product = p.includes(':') ? p.split(':')[1].trim() : p;
          return product.toLowerCase().includes(filters.product.toLowerCase());
        });
        if (!hasProduct) return false;
      }
      
      // Expo filter
      if (filters.expo && exhibitor.expo?.title !== filters.expo) {
        return false;
      }
      
      return true;
    });
  }, [exhibitors, filters]);

  // ========== INITIAL DATA FETCH ==========
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchExhibitors();
      fetchConversations();
      
      const interval = setInterval(fetchConversations, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user, fetchExhibitors, fetchConversations]);

  // ========== SCROLL TO BOTTOM ON NEW MESSAGES ==========
  useEffect(() => {
    if (messages.length > prevMessagesLengthRef.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages]);

  // Don't render until authenticated
  if (!isAuthenticated || !user) {
    return (
      <div className="contact-loading">
        <i className="fa fa-spinner fa-spin" /> Loading...
      </div>
    );
  }

  // Full Screen Mode
  if (fullScreenMode) {
    return (
      <FullScreenExhibitors
        exhibitors={exhibitors}
        loading={loadingExhibitors}
        error={exhibitorError}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        onSelectExhibitor={handleSelectExhibitor}
        onMessage={handleSelectExhibitor}
        onClose={handleCloseFullScreen}
        selectedExhibitor={selectedExhibitor}
      />
    );
  }

  return (
    <div className="contact-container">
      {/* Sidebar */}
      <div className={`contact-sidebar ${showMobileChat ? 'mobile-hidden' : ''}`}>
        <div className="sidebar-header">
          <div className="header-left">
            <h2>Messages</h2>
          </div>
          <div className="header-actions">
            {activeTab === 'exhibitors' && (
              <>
                <button 
                  className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
                  onClick={() => setShowFilters(!showFilters)}
                  title="Toggle filters"
                >
                  <i className="fa fa-sliders" />
                </button>
                <button 
                  className="fullscreen-toggle-btn"
                  onClick={handleFullScreen}
                  title="Full screen view"
                >
                  <i className="fa fa-expand" />
                </button>
              </>
            )}
            {unreadCount > 0 && (
              <span className="global-unread-badge">{unreadCount}</span>
            )}
          </div>
        </div>

        <div className="sidebar-tabs">
          <button 
            className={`tab-btn ${activeTab === 'exhibitors' ? 'active' : ''}`}
            onClick={() => setActiveTab('exhibitors')}
          >
            <i className="fa fa-users" />
            <span>Exhibitors</span>
            <span className="tab-count">{filteredExhibitors.length}</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => setActiveTab('messages')}
          >
            <i className="fa fa-comments" />
            <span>Conversations</span>
            {unreadCount > 0 && (
              <span className="tab-unread-badge">{unreadCount}</span>
            )}
          </button>
        </div>

        {/* Filters Panel */}
        {activeTab === 'exhibitors' && showFilters && (
          <FilterOptions
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
            exhibitors={exhibitors}
          />
        )}

        <div className="sidebar-content">
          {activeTab === 'exhibitors' ? (
            /* Exhibitors Grid */
            <div className="exhibitors-grid">
              {loadingExhibitors ? (
                <div className="list-loader">
                  <i className="fa fa-spinner fa-spin" /> Loading exhibitors...
                </div>
              ) : exhibitorError ? (
                <div className="list-error">
                  <i className="fa fa-exclamation-circle" /> {exhibitorError}
                  <button onClick={fetchExhibitors} className="retry-btn">
                    Retry
                  </button>
                </div>
              ) : filteredExhibitors.length === 0 ? (
                <div className="list-empty">
                  <i className="fa fa-users" />
                  <h4>No Exhibitors Found</h4>
                  <p>
                    {Object.values(filters).some(Boolean)
                      ? 'Try adjusting your filters'
                      : 'No approved exhibitors available'}
                  </p>
                  {Object.values(filters).some(Boolean) && (
                    <button className="clear-filters-btn" onClick={handleClearFilters}>
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                filteredExhibitors.map(exhibitor => (
                  <ExhibitorCard
                    key={exhibitor._id}
                    exhibitor={exhibitor}
                    isSelected={selectedExhibitor === exhibitor._id}
                    onSelect={handleSelectExhibitor}
                    onMessage={handleSelectExhibitor}
                  />
                ))
              )}
            </div>
          ) : (
            /* Conversations List */
            <div className="conversations-list">
              {conversations.length === 0 ? (
                <div className="list-empty">
                  <i className="fa fa-comments" />
                  <h4>No Conversations</h4>
                  <p>Start messaging exhibitors from the Exhibitors tab</p>
                  <button 
                    className="primary-btn small"
                    onClick={() => setActiveTab('exhibitors')}
                  >
                    Browse Exhibitors
                  </button>
                </div>
              ) : (
                conversations.map(conv => (
                  <ConversationItem
                    key={conv.partnerId}
                    conversation={conv}
                    isSelected={selectedExhibitorData && getExhibitorUserId(selectedExhibitorData) === conv.partnerId}
                    onSelect={handleSelectConversation}
                    formatTime={formatTime}
                  />
                ))
              )}
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar gradient-bg">
              {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase()}
            </div>
            <div className="user-info">
              <span className="user-name">{user?.name || user?.email}</span>
              <span className="user-role">Exhibitor</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className={`contact-main ${showMobileChat ? 'mobile-show' : ''}`}>
        {selectedExhibitorData ? (
          <>
            {/* Chat Header */}
            <div className="chat-header">
              <button className="back-to-sidebar" onClick={() => setShowMobileChat(false)}>
                <i className="fa fa-arrow-left" />
              </button>
              
              {/* Close button to return to welcome screen */}
              <button 
                className="close-chat-btn" 
                onClick={handleCloseChat}
                title="Close chat"
              >
                <i className="fa fa-times" />
              </button>
              
              <div className="chat-header-info">
                <div className="chat-avatar">
                  {selectedExhibitorData.logo ? (
                    <img 
                      src={selectedExhibitorData.logo.startsWith('http') ? selectedExhibitorData.logo : `http://localhost:3000/uploads/${selectedExhibitorData.logo}`} 
                      alt={selectedExhibitorData.companyName}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        e.target.parentNode.innerHTML = '<div class="avatar-placeholder gradient-bg">' + (selectedExhibitorData.companyName?.charAt(0) || 'E') + '</div>';
                      }}
                    />
                  ) : (
                    <div className="avatar-placeholder gradient-bg">
                      {selectedExhibitorData.companyName?.charAt(0) || 'E'}
                    </div>
                  )}
                </div>
                <div className="chat-info">
                  <h3>{selectedExhibitorData.companyName}</h3>
                  <p className="exhibitor-category">
                    {selectedExhibitorData.expo?.title && (
                      <><i className="fa fa-calendar" /> {selectedExhibitorData.expo.title}</>
                    )}
                  </p>
                </div>
              </div>
              
              <div className="message-type-selector">
                <button 
                  className={`type-btn ${messageType === 'inquiry' ? 'active' : ''}`}
                  onClick={() => setMessageType('inquiry')}
                >
                  <i className="fa fa-question-circle" /> Inquiry
                </button>
                <button 
                  className={`type-btn ${messageType === 'collaboration' ? 'active' : ''}`}
                  onClick={() => setMessageType('collaboration')}
                >
                  <i className="fa fa-handshake-o" /> Collaboration
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="messages-container">
              {loadingMessages ? (
                <div className="messages-loader">
                  <i className="fa fa-spinner fa-spin" /> Loading...
                </div>
              ) : messages.length === 0 ? (
                <div className="no-messages">
                  <i className="fa fa-comment-o" />
                  <h4>No messages yet</h4>
                  <p>Send your first message to {selectedExhibitorData.companyName}</p>
                  <div className="suggested-messages">
                    <button 
                      className="suggestion-btn"
                      onClick={() => setNewMessage(`Hi ${selectedExhibitorData.companyName}, I'm interested in learning more about your products.`)}
                    >
                      💬 Introduction
                    </button>
                    <button 
                      className="suggestion-btn"
                      onClick={() => setNewMessage(`I'd like to discuss potential collaboration opportunities with ${selectedExhibitorData.companyName}.`)}
                    >
                      🤝 Collaboration
                    </button>
                  </div>
                </div>
              ) : (
                messages.map((message) => {
                  const senderId = message.sender?._id || message.sender;
                  const isUserSender = senderId === getUserId(user);
                  
                  return (
                    <div key={message._id} className={`message ${isUserSender ? 'sent' : 'received'}`}>
                      <div className="message-content">
                        <p>{message.message}</p>
                        <div className="message-meta">
                          <span className="message-type">{message.type}</span>
                          <span className="message-time">
                            {new Date(message.createdAt).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          {isUserSender && (
                            <button
                              className="delete-message-btn"
                              onClick={() => deleteMessage(message._id)}
                              title="Delete"
                            >
                              <i className="fa fa-trash" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form className="message-input-form" onSubmit={sendMessage}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={`Type your ${messageType}...`}
                className="message-input"
                disabled={sendingMessage}
              />
              <button 
                type="submit" 
                className="send-btn"
                disabled={!newMessage.trim() || sendingMessage}
              >
                {sendingMessage ? <i className="fa fa-spinner fa-spin" /> : <i className="fa fa-send" />}
              </button>
            </form>
          </>
        ) : (
          <WelcomeScreen
            exhibitorCount={filteredExhibitors.length}
            conversationCount={conversations.length}
            unreadCount={unreadCount}
            onGetStarted={() => setActiveTab('exhibitors')}
            onFullScreen={handleFullScreen}
          />
        )}
      </div>
    </div>
  );
}

export default Contacts;




















// // contact.jsx
// import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import './assets/contacts.css';

// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// // ========== HELPERS ==========
// function getUser() {
//   try {
//     const localUser = localStorage.getItem("user");
//     if (localUser) {
//       return JSON.parse(localUser);
//     }
//     const sessionUser = sessionStorage.getItem("user");
//     if (sessionUser) {
//       return JSON.parse(sessionUser);
//     }
//     return null;
//   } catch (error) {
//     console.error("Error parsing user:", error);
//     return null;
//   }
// }

// function getToken() {
//   return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
// }

// function formatTime(timestamp) {
//   if (!timestamp) return '';
//   const date = new Date(timestamp);
//   const now = new Date();
//   const diffMs = now - date;
//   const diffMins = Math.floor(diffMs / 60000);
//   const diffHours = Math.floor(diffMs / 3600000);
//   const diffDays = Math.floor(diffMs / 86400000);

//   if (diffMins < 1) return 'Just now';
//   if (diffMins < 60) return `${diffMins} min ago`;
//   if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
//   if (diffDays === 1) return 'Yesterday';
//   return date.toLocaleDateString();
// }

// // ========== FILTER OPTIONS COMPONENT ==========
// const FilterOptions = ({ filters, onFilterChange, onClearFilters, exhibitors }) => {
//   // Extract all unique categories, products, and expos
//   const categories = useMemo(() => {
//     const cats = new Set();
//     exhibitors.forEach(ex => {
//       if (ex.category) cats.add(ex.category);
//       // Also check products for categories
//       ex.products?.forEach(p => {
//         if (p.includes(':')) {
//           const [cat] = p.split(':');
//           cats.add(cat.trim());
//         }
//       });
//     });
//     return Array.from(cats).sort();
//   }, [exhibitors]);

//   const allProducts = useMemo(() => {
//     const prods = new Set();
//     exhibitors.forEach(ex => {
//       ex.products?.forEach(p => {
//         const product = p.includes(':') ? p.split(':')[1].trim() : p;
//         prods.add(product);
//       });
//     });
//     return Array.from(prods).sort();
//   }, [exhibitors]);

//   const companies = useMemo(() => {
//     return exhibitors.map(ex => ex.companyName).sort();
//   }, [exhibitors]);

//   const expos = useMemo(() => {
//     const expoSet = new Set();
//     exhibitors.forEach(ex => {
//       if (ex.expo?.title) expoSet.add(ex.expo.title);
//     });
//     return Array.from(expoSet).sort();
//   }, [exhibitors]);

//   return (
//     <div className="filter-panel">
//       <div className="filter-header">
//         <h4><i className="fa fa-filter" /> Filter Exhibitors</h4>
//         <button className="clear-filters-btn" onClick={onClearFilters}>
//           <i className="fa fa-times" /> Clear All
//         </button>
//       </div>

//       <div className="filter-grid">
//         {/* Search by Company */}
//         <div className="filter-group">
//           <label><i className="fa fa-building" /> Company</label>
//           <select
//             value={filters.company}
//             onChange={(e) => onFilterChange('company', e.target.value)}
//             className="filter-select"
//           >
//             <option value="">All Companies</option>
//             {companies.map(company => (
//               <option key={company} value={company}>{company}</option>
//             ))}
//           </select>
//         </div>

//         {/* Search by Category */}
//         <div className="filter-group">
//           <label><i className="fa fa-tag" /> Category</label>
//           <select
//             value={filters.category}
//             onChange={(e) => onFilterChange('category', e.target.value)}
//             className="filter-select"
//           >
//             <option value="">All Categories</option>
//             {categories.map(cat => (
//               <option key={cat} value={cat}>{cat}</option>
//             ))}
//           </select>
//         </div>

//         {/* Search by Product */}
//         <div className="filter-group">
//           <label><i className="fa fa-cube" /> Product/Service</label>
//           <select
//             value={filters.product}
//             onChange={(e) => onFilterChange('product', e.target.value)}
//             className="filter-select"
//           >
//             <option value="">All Products</option>
//             {allProducts.map(prod => (
//               <option key={prod} value={prod}>{prod}</option>
//             ))}
//           </select>
//         </div>

//         {/* Search by Expo */}
//         <div className="filter-group">
//           <label><i className="fa fa-calendar" /> Expo Event</label>
//           <select
//             value={filters.expo}
//             onChange={(e) => onFilterChange('expo', e.target.value)}
//             className="filter-select"
//           >
//             <option value="">All Expos</option>
//             {expos.map(expo => (
//               <option key={expo} value={expo}>{expo}</option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* Active Filters Display */}
//       {(filters.company || filters.category || filters.product || filters.expo) && (
//         <div className="active-filters">
//           <span className="active-filters-label">Active Filters:</span>
//           {filters.company && (
//             <span className="filter-tag">
//               Company: {filters.company}
//               <button onClick={() => onFilterChange('company', '')}>×</button>
//             </span>
//           )}
//           {filters.category && (
//             <span className="filter-tag">
//               Category: {filters.category}
//               <button onClick={() => onFilterChange('category', '')}>×</button>
//             </span>
//           )}
//           {filters.product && (
//             <span className="filter-tag">
//               Product: {filters.product}
//               <button onClick={() => onFilterChange('product', '')}>×</button>
//             </span>
//           )}
//           {filters.expo && (
//             <span className="filter-tag">
//               Expo: {filters.expo}
//               <button onClick={() => onFilterChange('expo', '')}>×</button>
//             </span>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// // ========== EXHIBITOR CARD COMPONENT ==========
// const ExhibitorCard = ({ exhibitor, isSelected, onSelect, onMessage }) => {
//   // Parse products to extract categories
//   const productsByCategory = useMemo(() => {
//     const categorized = {};
//     exhibitor.products?.forEach(p => {
//       if (p.includes(':')) {
//         const [category, product] = p.split(':').map(s => s.trim());
//         if (!categorized[category]) categorized[category] = [];
//         categorized[category].push(product);
//       } else {
//         if (!categorized['General']) categorized['General'] = [];
//         categorized['General'].push(p);
//       }
//     });
//     return categorized;
//   }, [exhibitor]);

//   return (
//     <div 
//       className={`exhibitor-card ${isSelected ? 'selected' : ''}`}
//       onClick={() => onSelect(exhibitor)}
//     >
//       <div className="exhibitor-card-header">
//         <div className="exhibitor-avatar">
//           {exhibitor.logo ? (
//             <img 
//               src={exhibitor.logo.startsWith('http') ? exhibitor.logo : `http://localhost:3000/uploads/${exhibitor.logo}`} 
//               alt={exhibitor.companyName}
//               onError={(e) => {
//                 e.target.onerror = null;
//                 e.target.style.display = 'none';
//                 e.target.parentNode.innerHTML = '<div class="avatar-placeholder gradient-bg">' + (exhibitor.companyName?.charAt(0) || 'E') + '</div>';
//               }}
//             />
//           ) : (
//             <div className="avatar-placeholder gradient-bg">
//               {exhibitor.companyName?.charAt(0) || 'E'}
//             </div>
//           )}
//         </div>
//         <div className="exhibitor-header-info">
//           <h3 className="exhibitor-name">{exhibitor.companyName}</h3>
//           {exhibitor.expo?.title && (
//             <span className="exhibitor-expo">
//               <i className="fa fa-calendar" /> {exhibitor.expo.title}
//             </span>
//           )}
//         </div>
//         <span className="exhibitor-status">
//           <i className="fa fa-circle" /> Online
//         </span>
//       </div>

//       <div className="exhibitor-card-body">
//         <p className="exhibitor-description">
//           {exhibitor.description || 'No description provided.'}
//         </p>

//         {/* Products by Category */}
//         <div className="exhibitor-products">
//           <h4><i className="fa fa-tags" /> Products & Services</h4>
//           {Object.entries(productsByCategory).map(([category, products]) => (
//             <div key={category} className="product-category">
//               <span className="category-badge">{category}</span>
//               <div className="product-tags">
//                 {products.map((product, idx) => (
//                   <span key={idx} className="product-tag">{product}</span>
//                 ))}
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Contact Info */}
//         <div className="exhibitor-contact-info">
//           {exhibitor.contactEmail && (
//             <span><i className="fa fa-envelope" /> {exhibitor.contactEmail}</span>
//           )}
//           {exhibitor.contactPhone && (
//             <span><i className="fa fa-phone" /> {exhibitor.contactPhone}</span>
//           )}
//         </div>
//       </div>

//       <div className="exhibitor-card-footer">
//         <button 
//           className="message-now-btn"
//           onClick={(e) => {
//             e.stopPropagation();
//             onMessage(exhibitor);
//           }}
//         >
//           <i className="fa fa-comment" /> Message Now
//         </button>
//       </div>
//     </div>
//   );
// };

// // ========== FULL SCREEN EXHIBITORS VIEW ==========
// const FullScreenExhibitors = ({ 
//   exhibitors, 
//   loading, 
//   error, 
//   filters,
//   onFilterChange,
//   onClearFilters,
//   onSelectExhibitor,
//   onMessage,
//   onClose,
//   selectedExhibitor
// }) => {
//   const [searchTerm, setSearchTerm] = useState('');
  
//   // Filter exhibitors based on search term
//   const filteredExhibitors = useMemo(() => {
//     return exhibitors.filter(exhibitor => {
//       if (!searchTerm) return true;
//       const term = searchTerm.toLowerCase();
//       return (
//         exhibitor.companyName?.toLowerCase().includes(term) ||
//         exhibitor.description?.toLowerCase().includes(term) ||
//         exhibitor.products?.some(p => p.toLowerCase().includes(term)) ||
//         exhibitor.contactEmail?.toLowerCase().includes(term)
//       );
//     });
//   }, [exhibitors, searchTerm]);

//   return (
//     <div className="fullscreen-exhibitors">
//       <div className="fullscreen-header">
//         <div className="fullscreen-header-left">
//           <button className="fullscreen-close-btn" onClick={onClose}>
//             <i className="fa fa-arrow-left" />
//           </button>
//           <h2>Browse Exhibitors</h2>
//         </div>
        
//         <div className="fullscreen-search">
//           <i className="fa fa-search" />
//           <input
//             type="text"
//             placeholder="Search exhibitors by name, products, or description..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//           {searchTerm && (
//             <button className="search-clear" onClick={() => setSearchTerm('')}>
//               <i className="fa fa-times-circle" />
//             </button>
//           )}
//         </div>
        
//         <div className="fullscreen-stats">
//           <span className="stats-badge">
//             <i className="fa fa-users" /> {filteredExhibitors.length} Exhibitors
//           </span>
//           <span className="stats-badge">
//             <i className="fa fa-filter" /> Active Filters: {
//               Object.values(filters).filter(Boolean).length
//             }
//           </span>
//         </div>
//       </div>

//       <div className="fullscreen-filters">
//         <FilterOptions
//           filters={filters}
//           onFilterChange={onFilterChange}
//           onClearFilters={onClearFilters}
//           exhibitors={exhibitors}
//         />
//       </div>

//       <div className="fullscreen-content">
//         {loading ? (
//           <div className="fullscreen-loader">
//             <i className="fa fa-spinner fa-spin" />
//             <p>Loading exhibitors...</p>
//           </div>
//         ) : error ? (
//           <div className="fullscreen-error">
//             <i className="fa fa-exclamation-circle" />
//             <p>{error}</p>
//             <button className="retry-btn" onClick={() => window.location.reload()}>
//               Retry
//             </button>
//           </div>
//         ) : filteredExhibitors.length === 0 ? (
//           <div className="fullscreen-empty">
//             <i className="fa fa-users" />
//             <h3>No Exhibitors Found</h3>
//             <p>
//               {searchTerm 
//                 ? `No results match "${searchTerm}"`
//                 : Object.values(filters).some(Boolean)
//                 ? 'No exhibitors match your filter criteria'
//                 : 'No exhibitors available'}
//             </p>
//             {(searchTerm || Object.values(filters).some(Boolean)) && (
//               <button 
//                 className="clear-all-btn"
//                 onClick={() => {
//                   setSearchTerm('');
//                   onClearFilters();
//                 }}
//               >
//                 Clear All Filters
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="fullscreen-grid">
//             {filteredExhibitors.map(exhibitor => (
//               <ExhibitorCard
//                 key={exhibitor._id}
//                 exhibitor={exhibitor}
//                 isSelected={selectedExhibitor === exhibitor._id}
//                 onSelect={onSelectExhibitor}
//                 onMessage={onMessage}
//               />
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// // ========== CONVERSATION ITEM COMPONENT ==========
// const ConversationItem = ({ conversation, isSelected, onSelect, formatTime }) => {
//   return (
//     <div 
//       className={`conversation-item ${isSelected ? 'selected' : ''}`}
//       onClick={() => onSelect(conversation)}
//     >
//       <div className="conversation-avatar">
//         <div className="avatar-placeholder gradient-bg">
//           {conversation.partner?.name?.charAt(0) || 
//            conversation.partner?.email?.charAt(0) || 
//            conversation.partnerId?.charAt(0) || 
//            'U'}
//         </div>
//       </div>
//       <div className="conversation-info">
//         <div className="conversation-header">
//           <h4>
//             {conversation.partner?.name || 
//              conversation.partner?.email || 
//              `User ${conversation.partnerId?.substring(0, 6)}...`}
//           </h4>
//           <span className="message-time">{formatTime(conversation.lastMessage?.createdAt)}</span>
//         </div>
//         <div className="conversation-preview">
//           <p className="last-message">
//             {conversation.lastMessage?.message?.substring(0, 40)}
//             {conversation.lastMessage?.message?.length > 40 ? '...' : ''}
//           </p>
//           {conversation.unreadCount > 0 && (
//             <span className="unread-badge pulse-animation">{conversation.unreadCount}</span>
//           )}
//         </div>
//         <span className="message-type-indicator">
//           <i className={`fa fa-${conversation.lastMessage?.type === 'inquiry' ? 'question-circle' : 'handshake-o'}`} />
//           {conversation.lastMessage?.type}
//         </span>
//       </div>
//     </div>
//   );
// };

// // ========== WELCOME SCREEN COMPONENT ==========
// const WelcomeScreen = ({ exhibitorCount, conversationCount, unreadCount, onGetStarted, onFullScreen }) => {
//   return (
//     <div className="welcome-screen" style={{
//       backgroundImage: 'url("https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80")'
//     }}>
//       <div className="welcome-content">
//         <h1>Connect with Exhibitors</h1>
        
//         <p className="welcome-description">
//           Discover and connect with approved exhibitors. Filter by company, category, products, 
//           or expo events to find the right partners for your business.
//         </p>
        
//         <div className="welcome-stats">
//           <div className="stat-item">
//             <span className="stat-number">{exhibitorCount}</span>
//             <span className="stat-label">Exhibitors</span>
//           </div>
//           <div className="stat-item">
//             <span className="stat-number">{conversationCount}</span>
//             <span className="stat-label">Conversations</span>
//           </div>
//           <div className="stat-item">
//             <span className="stat-number">{unreadCount}</span>
//             <span className="stat-label">Unread</span>
//           </div>
//         </div>
        
//         <div className="welcome-features">
//           <div className="feature-chip">
//             <i className="fa fa-filter" /> Filter by Category
//           </div>
//           <div className="feature-chip">
//             <i className="fa fa-cube" /> Search Products
//           </div>
//           <div className="feature-chip">
//             <i className="fa fa-building" /> Browse Companies
//           </div>
//           <div className="feature-chip">
//             <i className="fa fa-calendar" /> Expo Events
//           </div>
//         </div>
        
//         {exhibitorCount > 0 ? (
//           <div className="welcome-actions">
//             <button className="get-started-btn" onClick={onGetStarted}>
//               <i className="fa fa-comments" /> Browse Exhibitors
//             </button>
//             <button className="fullscreen-view-btn" onClick={onFullScreen}>
//               <i className="fa fa-expand" /> Full Screen View
//             </button>
//           </div>
//         ) : (
//           <div className="no-exhibitors-message">
//             <i className="fa fa-info-circle" />
//             <p>No approved exhibitors available yet</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// // ========== MAIN COMPONENT ==========
// const Contacts = () => {
//   const navigate = useNavigate();
//   const [user, setUser] = useState(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
  
//   // Exhibitors state
//   const [exhibitors, setExhibitors] = useState([]);
//   const [loadingExhibitors, setLoadingExhibitors] = useState(false);
//   const [exhibitorError, setExhibitorError] = useState("");
  
//   // Filter state
//   const [filters, setFilters] = useState({
//     company: '',
//     category: '',
//     product: '',
//     expo: ''
//   });
  
//   // Conversations state
//   const [conversations, setConversations] = useState([]);
//   const [selectedExhibitor, setSelectedExhibitor] = useState(null);
//   const [selectedExhibitorData, setSelectedExhibitorData] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [loadingMessages, setLoadingMessages] = useState(false);
  
//   // Message input state
//   const [newMessage, setNewMessage] = useState('');
//   const [messageType, setMessageType] = useState('inquiry');
//   const [sendingMessage, setSendingMessage] = useState(false);
  
//   // UI state
//   const [activeTab, setActiveTab] = useState('exhibitors');
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [showMobileChat, setShowMobileChat] = useState(false);
//   const [showFilters, setShowFilters] = useState(false);
//   const [fullScreenMode, setFullScreenMode] = useState(false);
  
//   // Refs
//   const messagesEndRef = useRef(null);
//   const prevMessagesLengthRef = useRef(0);

//   // Helper to get user ID
//   const getUserId = (userObj) => {
//     if (!userObj) return null;
//     return userObj._id || userObj.id || null;
//   };

//   // Helper to get exhibitor's user ID
//   const getExhibitorUserId = (exhibitor) => {
//     if (!exhibitor) return null;
//     if (exhibitor.user) {
//       if (typeof exhibitor.user === 'object') {
//         return exhibitor.user._id || exhibitor.user.id;
//       }
//       return exhibitor.user;
//     }
//     return null;
//   };

//   // ========== AUTH CHECK ==========
//   useEffect(() => {
//     const checkAuth = () => {
//       const currentUser = getUser();
//       const token = getToken();
      
//       if (!currentUser || !token) {
//         navigate("/login");
//         return false;
//       }
      
//       const normalizedUser = {
//         ...currentUser,
//         _id: currentUser._id || currentUser.id
//       };
      
//       setUser(normalizedUser);
//       setIsAuthenticated(true);
//       return true;
//     };
    
//     checkAuth();
//   }, [navigate]);

//   // ========== FETCH EXHIBITORS ==========
//   const fetchExhibitors = useCallback(async () => {
//     if (!user) return;
    
//     setLoadingExhibitors(true);
//     setExhibitorError("");
    
//     try {
//       const response = await axios.get(`${API_BASE}/exhibitor/list`, {
//         headers: { Authorization: `Bearer ${getToken()}` }
//       });
      
//       const allExhibitors = response.data.data || response.data || [];
//       const userId = getUserId(user);
      
//       // Filter out current user and only include approved exhibitors
//       const otherExhibitors = allExhibitors.filter(exhibitor => {
//         const exhibitorUserId = getExhibitorUserId(exhibitor);
//         const isNotCurrentUser = exhibitorUserId?.toString() !== userId?.toString();
//         const isApproved = exhibitor.approved === true;
//         return isNotCurrentUser && isApproved;
//       });
      
//       // Enrich exhibitor data with expo information
//       const enrichedExhibitors = otherExhibitors.map(exhibitor => ({
//         ...exhibitor,
//         expoTitle: exhibitor.expo?.title || 'Unknown Expo'
//       }));
      
//       setExhibitors(enrichedExhibitors);
//     } catch (error) {
//       console.error("Error fetching exhibitors:", error);
//       setExhibitorError("Failed to load exhibitors");
//     } finally {
//       setLoadingExhibitors(false);
//     }
//   }, [user]);

//   // ========== FETCH CONVERSATIONS ==========
//   const fetchConversations = useCallback(async () => {
//     if (!user) return;
    
//     try {
//       const response = await axios.get(`${API_BASE}/contact/list`, {
//         headers: { Authorization: `Bearer ${getToken()}` }
//       });
      
//       const allMessages = response.data.data || [];
//       const userId = getUserId(user);
      
//       // Filter messages where user is sender or receiver
//       const userMessages = allMessages.filter(msg => {
//         const senderId = msg.sender?._id || msg.sender;
//         const receiverId = msg.receiver?._id || msg.receiver;
//         return senderId === userId || receiverId === userId;
//       });
      
//       // Group messages by conversation partner
//       const conversationMap = new Map();
//       let unread = 0;
      
//       userMessages.forEach(msg => {
//         const senderId = msg.sender?._id || msg.sender;
//         const receiverId = msg.receiver?._id || msg.receiver;
        
//         const isUserSender = senderId === userId;
//         const partnerId = isUserSender ? receiverId : senderId;
//         const partner = isUserSender ? msg.receiver : msg.sender;
        
//         if (!partnerId) return;
        
//         if (!isUserSender && !msg.read) unread++;
        
//         if (!conversationMap.has(partnerId)) {
//           conversationMap.set(partnerId, {
//             partnerId,
//             partner,
//             lastMessage: msg,
//             unreadCount: (!isUserSender && !msg.read) ? 1 : 0,
//             updatedAt: new Date(msg.createdAt)
//           });
//         } else {
//           const existing = conversationMap.get(partnerId);
//           const msgDate = new Date(msg.createdAt);
//           if (msgDate > existing.updatedAt) {
//             existing.lastMessage = msg;
//             existing.updatedAt = msgDate;
//           }
//           if (!isUserSender && !msg.read) {
//             existing.unreadCount += 1;
//           }
//         }
//       });
      
//       const conversationArray = Array.from(conversationMap.values())
//         .sort((a, b) => b.updatedAt - a.updatedAt);
      
//       setConversations(conversationArray);
//       setUnreadCount(unread);
//     } catch (error) {
//       console.error("Error fetching conversations:", error);
//     }
//   }, [user]);

//   // ========== FETCH MESSAGES ==========
//   const fetchMessages = useCallback(async (partnerUserId) => {
//     if (!user || !partnerUserId) return;
    
//     setLoadingMessages(true);
    
//     try {
//       const userId = getUserId(user);
//       const response = await axios.get(
//         `${API_BASE}/contact/conversation/${userId}/${partnerUserId}`,
//         { headers: { Authorization: `Bearer ${getToken()}` } }
//       );
      
//       const messages = response.data.data || [];
//       setMessages(messages);
//       prevMessagesLengthRef.current = messages.length;
      
//       // Mark received messages as read
//       messages.forEach(msg => {
//         const receiverId = msg.receiver?._id || msg.receiver;
//         if (receiverId === userId && !msg.read) {
//           markAsRead(msg._id);
//         }
//       });
//     } catch (error) {
//       console.error("Error fetching messages:", error);
//     } finally {
//       setLoadingMessages(false);
//     }
//   }, [user]);

//   // ========== MARK MESSAGE AS READ ==========
//   const markAsRead = async (messageId) => {
//     try {
//       await axios.put(`${API_BASE}/contact/read/${messageId}`, {}, {
//         headers: { Authorization: `Bearer ${getToken()}` }
//       });
      
//       setMessages(prev => 
//         prev.map(msg => msg._id === messageId ? { ...msg, read: true } : msg)
//       );
//       fetchConversations();
//     } catch (error) {
//       console.error("Error marking message as read:", error);
//     }
//   };

//   // ========== SEND MESSAGE ==========
//   const sendMessage = async (e) => {
//     e.preventDefault();
//     if (!newMessage.trim() || !selectedExhibitorData || !user) return;
    
//     setSendingMessage(true);
    
//     try {
//       const receiverUserId = getExhibitorUserId(selectedExhibitorData);
//       const senderUserId = getUserId(user);
      
//       if (!receiverUserId) {
//         alert("Cannot send message: Receiver information missing");
//         return;
//       }
      
//       const messageData = {
//         sender: senderUserId,
//         receiver: receiverUserId,
//         message: newMessage.trim(),
//         type: messageType,
//         read: false
//       };
      
//       const response = await axios.post(`${API_BASE}/contact/send`, messageData, {
//         headers: { Authorization: `Bearer ${getToken()}` }
//       });
      
//       setMessages(prev => [...prev, response.data.data]);
//       setNewMessage('');
//       fetchConversations();
//     } catch (error) {
//       console.error("Error sending message:", error);
//       alert("Failed to send message");
//     } finally {
//       setSendingMessage(false);
//     }
//   };

//   // ========== DELETE MESSAGE ==========
//   const deleteMessage = async (messageId) => {
//     if (!window.confirm('Delete this message?')) return;
    
//     try {
//       await axios.delete(`${API_BASE}/contact/delete/${messageId}`, {
//         headers: { Authorization: `Bearer ${getToken()}` }
//       });
      
//       setMessages(prev => prev.filter(msg => msg._id !== messageId));
//       fetchConversations();
//     } catch (error) {
//       console.error("Error deleting message:", error);
//       alert("Failed to delete message");
//     }
//   };

//   // ========== HANDLE EXHIBITOR SELECTION ==========
//   const handleSelectExhibitor = (exhibitor) => {
//     const exhibitorUserId = getExhibitorUserId(exhibitor);
    
//     if (!exhibitorUserId) {
//       alert("Cannot start conversation: Exhibitor information missing");
//       return;
//     }
    
//     setSelectedExhibitor(exhibitor._id);
//     setSelectedExhibitorData(exhibitor);
//     setShowMobileChat(true);
//     setFullScreenMode(false); // Exit full screen when opening chat
//     fetchMessages(exhibitorUserId);
//   };

//   // ========== HANDLE CONVERSATION SELECTION ==========
//   const handleSelectConversation = (conversation) => {
//     const exhibitor = exhibitors.find(e => 
//       getExhibitorUserId(e) === conversation.partnerId
//     );
    
//     if (exhibitor) {
//       setSelectedExhibitor(exhibitor._id);
//       setSelectedExhibitorData(exhibitor);
//       fetchMessages(conversation.partnerId);
//     } else {
//       setSelectedExhibitorData(null);
//       fetchMessages(conversation.partnerId);
//     }
//     setShowMobileChat(true);
//   };

//   // ========== HANDLE CLOSE CHAT ==========
//   const handleCloseChat = () => {
//     setSelectedExhibitor(null);
//     setSelectedExhibitorData(null);
//     setMessages([]);
//     setShowMobileChat(false);
//   };

//   // ========== FILTER HANDLERS ==========
//   const handleFilterChange = (filterName, value) => {
//     setFilters(prev => ({ ...prev, [filterName]: value }));
//   };

//   const handleClearFilters = () => {
//     setFilters({
//       company: '',
//       category: '',
//       product: '',
//       expo: ''
//     });
//   };

//   // ========== FULL SCREEN HANDLERS ==========
//   const handleFullScreen = () => {
//     setFullScreenMode(true);
//   };

//   const handleCloseFullScreen = () => {
//     setFullScreenMode(false);
//   };

//   // ========== FILTERED EXHIBITORS ==========
//   const filteredExhibitors = useMemo(() => {
//     return exhibitors.filter(exhibitor => {
//       // Company filter
//       if (filters.company && exhibitor.companyName !== filters.company) {
//         return false;
//       }
      
//       // Category filter - check products for category
//       if (filters.category) {
//         const hasCategory = exhibitor.products?.some(p => 
//           p.toLowerCase().includes(filters.category.toLowerCase()) ||
//           (p.includes(':') && p.split(':')[0].trim().toLowerCase() === filters.category.toLowerCase())
//         );
//         if (!hasCategory) return false;
//       }
      
//       // Product filter
//       if (filters.product) {
//         const hasProduct = exhibitor.products?.some(p => {
//           const product = p.includes(':') ? p.split(':')[1].trim() : p;
//           return product.toLowerCase().includes(filters.product.toLowerCase());
//         });
//         if (!hasProduct) return false;
//       }
      
//       // Expo filter
//       if (filters.expo && exhibitor.expo?.title !== filters.expo) {
//         return false;
//       }
      
//       return true;
//     });
//   }, [exhibitors, filters]);

//   // ========== INITIAL DATA FETCH ==========
//   useEffect(() => {
//     if (isAuthenticated && user) {
//       fetchExhibitors();
//       fetchConversations();
      
//       const interval = setInterval(fetchConversations, 30000);
//       return () => clearInterval(interval);
//     }
//   }, [isAuthenticated, user, fetchExhibitors, fetchConversations]);

//   // ========== SCROLL TO BOTTOM ON NEW MESSAGES ==========
//   useEffect(() => {
//     if (messages.length > prevMessagesLengthRef.current && messagesEndRef.current) {
//       messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
//     }
//     prevMessagesLengthRef.current = messages.length;
//   }, [messages]);

//   // Don't render until authenticated
//   if (!isAuthenticated || !user) {
//     return (
//       <div className="contact-loading">
//         <i className="fa fa-spinner fa-spin" /> Loading...
//       </div>
//     );
//   }

//   // Full Screen Mode
//   if (fullScreenMode) {
//     return (
//       <FullScreenExhibitors
//         exhibitors={exhibitors}
//         loading={loadingExhibitors}
//         error={exhibitorError}
//         filters={filters}
//         onFilterChange={handleFilterChange}
//         onClearFilters={handleClearFilters}
//         onSelectExhibitor={handleSelectExhibitor}
//         onMessage={handleSelectExhibitor}
//         onClose={handleCloseFullScreen}
//         selectedExhibitor={selectedExhibitor}
//       />
//     );
//   }

//   return (
//     <div className="contact-container">
//       {/* Sidebar */}
//       <div className={`contact-sidebar ${showMobileChat ? 'mobile-hidden' : ''}`}>
//         <div className="sidebar-header">
//           <div className="header-left">
//             <h2>Messages</h2>
//           </div>
//           <div className="header-actions">
//             {activeTab === 'exhibitors' && (
//               <>
//                 <button 
//                   className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
//                   onClick={() => setShowFilters(!showFilters)}
//                   title="Toggle filters"
//                 >
//                   <i className="fa fa-sliders" />
//                 </button>
//                 <button 
//                   className="fullscreen-toggle-btn"
//                   onClick={handleFullScreen}
//                   title="Full screen view"
//                 >
//                   <i className="fa fa-expand" />
//                 </button>
//               </>
//             )}
//             {unreadCount > 0 && (
//               <span className="global-unread-badge">{unreadCount}</span>
//             )}
//           </div>
//         </div>

//         <div className="sidebar-tabs">
//           <button 
//             className={`tab-btn ${activeTab === 'exhibitors' ? 'active' : ''}`}
//             onClick={() => setActiveTab('exhibitors')}
//           >
//             <i className="fa fa-users" />
//             <span>Exhibitors</span>
//             <span className="tab-count">{filteredExhibitors.length}</span>
//           </button>
//           <button 
//             className={`tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
//             onClick={() => setActiveTab('messages')}
//           >
//             <i className="fa fa-comments" />
//             <span>Conversations</span>
//             {unreadCount > 0 && (
//               <span className="tab-unread-badge">{unreadCount}</span>
//             )}
//           </button>
//         </div>

//         {/* Filters Panel */}
//         {activeTab === 'exhibitors' && showFilters && (
//           <FilterOptions
//             filters={filters}
//             onFilterChange={handleFilterChange}
//             onClearFilters={handleClearFilters}
//             exhibitors={exhibitors}
//           />
//         )}

//         <div className="sidebar-content">
//           {activeTab === 'exhibitors' ? (
//             /* Exhibitors Grid */
//             <div className="exhibitors-grid">
//               {loadingExhibitors ? (
//                 <div className="list-loader">
//                   <i className="fa fa-spinner fa-spin" /> Loading exhibitors...
//                 </div>
//               ) : exhibitorError ? (
//                 <div className="list-error">
//                   <i className="fa fa-exclamation-circle" /> {exhibitorError}
//                   <button onClick={fetchExhibitors} className="retry-btn">
//                     Retry
//                   </button>
//                 </div>
//               ) : filteredExhibitors.length === 0 ? (
//                 <div className="list-empty">
//                   <i className="fa fa-users" />
//                   <h4>No Exhibitors Found</h4>
//                   <p>
//                     {Object.values(filters).some(Boolean)
//                       ? 'Try adjusting your filters'
//                       : 'No approved exhibitors available'}
//                   </p>
//                   {Object.values(filters).some(Boolean) && (
//                     <button className="clear-filters-btn" onClick={handleClearFilters}>
//                       Clear Filters
//                     </button>
//                   )}
//                 </div>
//               ) : (
//                 filteredExhibitors.map(exhibitor => (
//                   <ExhibitorCard
//                     key={exhibitor._id}
//                     exhibitor={exhibitor}
//                     isSelected={selectedExhibitor === exhibitor._id}
//                     onSelect={handleSelectExhibitor}
//                     onMessage={handleSelectExhibitor}
//                   />
//                 ))
//               )}
//             </div>
//           ) : (
//             /* Conversations List */
//             <div className="conversations-list">
//               {conversations.length === 0 ? (
//                 <div className="list-empty">
//                   <i className="fa fa-comments" />
//                   <h4>No Conversations</h4>
//                   <p>Start messaging exhibitors from the Exhibitors tab</p>
//                   <button 
//                     className="primary-btn small"
//                     onClick={() => setActiveTab('exhibitors')}
//                   >
//                     Browse Exhibitors
//                   </button>
//                 </div>
//               ) : (
//                 conversations.map(conv => (
//                   <ConversationItem
//                     key={conv.partnerId}
//                     conversation={conv}
//                     isSelected={selectedExhibitorData && getExhibitorUserId(selectedExhibitorData) === conv.partnerId}
//                     onSelect={handleSelectConversation}
//                     formatTime={formatTime}
//                   />
//                 ))
//               )}
//             </div>
//           )}
//         </div>

//         {/* User Info */}
//         <div className="sidebar-footer">
//           <div className="sidebar-user">
//             <div className="user-avatar gradient-bg">
//               {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase()}
//             </div>
//             <div className="user-info">
//               <span className="user-name">{user?.name || user?.email}</span>
//               <span className="user-role">Exhibitor</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Main Area */}
//       <div className={`contact-main ${showMobileChat ? 'mobile-show' : ''}`}>
//         {selectedExhibitorData ? (
//           <>
//             {/* Chat Header */}
//             <div className="chat-header">
//               <button className="back-to-sidebar" onClick={() => setShowMobileChat(false)}>
//                 <i className="fa fa-arrow-left" />
//               </button>
              
//               {/* Close button to return to welcome screen */}
//               <button 
//                 className="close-chat-btn" 
//                 onClick={handleCloseChat}
//                 title="Close chat"
//               >
//                 <i className="fa fa-times" />
//               </button>
              
//               <div className="chat-header-info">
//                 <div className="chat-avatar">
//                   {selectedExhibitorData.logo ? (
//                     <img 
//                       src={selectedExhibitorData.logo.startsWith('http') ? selectedExhibitorData.logo : `http://localhost:3000/uploads/${selectedExhibitorData.logo}`} 
//                       alt={selectedExhibitorData.companyName}
//                       onError={(e) => {
//                         e.target.onerror = null;
//                         e.target.style.display = 'none';
//                         e.target.parentNode.innerHTML = '<div class="avatar-placeholder gradient-bg">' + (selectedExhibitorData.companyName?.charAt(0) || 'E') + '</div>';
//                       }}
//                     />
//                   ) : (
//                     <div className="avatar-placeholder gradient-bg">
//                       {selectedExhibitorData.companyName?.charAt(0) || 'E'}
//                     </div>
//                   )}
//                 </div>
//                 <div className="chat-info">
//                   <h3>{selectedExhibitorData.companyName}</h3>
//                   <p className="exhibitor-category">
//                     {selectedExhibitorData.expo?.title && (
//                       <><i className="fa fa-calendar" /> {selectedExhibitorData.expo.title}</>
//                     )}
//                   </p>
//                 </div>
//               </div>
              
//               <div className="message-type-selector">
//                 <button 
//                   className={`type-btn ${messageType === 'inquiry' ? 'active' : ''}`}
//                   onClick={() => setMessageType('inquiry')}
//                 >
//                   <i className="fa fa-question-circle" /> Inquiry
//                 </button>
//                 <button 
//                   className={`type-btn ${messageType === 'collaboration' ? 'active' : ''}`}
//                   onClick={() => setMessageType('collaboration')}
//                 >
//                   <i className="fa fa-handshake-o" /> Collaboration
//                 </button>
//               </div>
//             </div>

//             {/* Messages */}
//             <div className="messages-container">
//               {loadingMessages ? (
//                 <div className="messages-loader">
//                   <i className="fa fa-spinner fa-spin" /> Loading...
//                 </div>
//               ) : messages.length === 0 ? (
//                 <div className="no-messages">
//                   <i className="fa fa-comment-o" />
//                   <h4>No messages yet</h4>
//                   <p>Send your first message to {selectedExhibitorData.companyName}</p>
//                   <div className="suggested-messages">
//                     <button 
//                       className="suggestion-btn"
//                       onClick={() => setNewMessage(`Hi ${selectedExhibitorData.companyName}, I'm interested in learning more about your products.`)}
//                     >
//                       💬 Introduction
//                     </button>
//                     <button 
//                       className="suggestion-btn"
//                       onClick={() => setNewMessage(`I'd like to discuss potential collaboration opportunities with ${selectedExhibitorData.companyName}.`)}
//                     >
//                       🤝 Collaboration
//                     </button>
//                   </div>
//                 </div>
//               ) : (
//                 messages.map((message, index) => {
//                   const senderId = message.sender?._id || message.sender;
//                   const isUserSender = senderId === getUserId(user);
                  
//                   return (
//                     <div key={message._id} className={`message ${isUserSender ? 'sent' : 'received'}`}>
//                       <div className="message-content">
//                         <p>{message.message}</p>
//                         <div className="message-meta">
//                           <span className="message-type">{message.type}</span>
//                           <span className="message-time">
//                             {new Date(message.createdAt).toLocaleTimeString([], { 
//                               hour: '2-digit', 
//                               minute: '2-digit' 
//                             })}
//                           </span>
//                           {isUserSender && (
//                             <button
//                               className="delete-message-btn"
//                               onClick={() => deleteMessage(message._id)}
//                               title="Delete"
//                             >
//                               <i className="fa fa-trash" />
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })
//               )}
//               <div ref={messagesEndRef} />
//             </div>

//             {/* Message Input */}
//             <form className="message-input-form" onSubmit={sendMessage}>
//               <input
//                 type="text"
//                 value={newMessage}
//                 onChange={(e) => setNewMessage(e.target.value)}
//                 placeholder={`Type your ${messageType}...`}
//                 className="message-input"
//                 disabled={sendingMessage}
//               />
//               <button 
//                 type="submit" 
//                 className="send-btn"
//                 disabled={!newMessage.trim() || sendingMessage}
//               >
//                 {sendingMessage ? <i className="fa fa-spinner fa-spin" /> : <i className="fa fa-send" />}
//               </button>
//             </form>
//           </>
//         ) : (
//           <WelcomeScreen
//             exhibitorCount={filteredExhibitors.length}
//             conversationCount={conversations.length}
//             unreadCount={unreadCount}
//             onGetStarted={() => setActiveTab('exhibitors')}
//             onFullScreen={handleFullScreen}
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// export default Contacts;