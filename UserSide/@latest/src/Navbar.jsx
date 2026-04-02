



import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './assets/Navbar.css';

// ─── Auth helpers ─────────────────────────────────────────────────────────────
function getUser() {
  try {
    return JSON.parse(
      localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
    );
  } catch { 
    return null; 
  }
}

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
}

// ─── Role → dashboard path ────────────────────────────────────────────────────
function dashboardPath(role) {
  if (role === 'exhibitor') return '/dashboard';
  if (role === 'admin')     return '/admin/dashboard';
  if (role === 'attendee')  return '/dashboard';
  return '/';
}

// ─── Component ────────────────────────────────────────────────────────────────
function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeLink, setActiveLink] = useState(location.pathname);
  const [user, setUser] = useState(getUser);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);

  // Keep user state in sync when location changes (e.g. after login redirect)
  useEffect(() => {
    setUser(getUser());
    setActiveLink(location.pathname);
  }, [location.pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close search on outside click
  useEffect(() => {
    function handler(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
        setSearchQuery('');
        setSearchResults([]);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Focus input when search opens
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  function handleSetActive(path) {
    setActiveLink(path);
    setMobileMenuOpen(false);
  }

  function handleLogout() {
    clearAuth();
    setUser(null);
    setDropdownOpen(false);
    navigate('/');
  }

  function handleSearch(e) {
    e.preventDefault();
    setIsSearching(true);
    
    // Simulate search results
    if (searchQuery.trim()) {
      const mockResults = [
        { title: 'Conference Schedule', category: 'Schedule', link: '/schedule', icon: 'fa-calendar' },
        { title: 'Speaker: Emma Sandoval', category: 'Speakers', link: '/speakers/emma', icon: 'fa-user' },
        { title: 'Ticket Pricing', category: 'Tickets', link: '/ticket', icon: 'fa-ticket' },
        { title: 'Event Location', category: 'Contact', link: '/contact', icon: 'fa-map-marker' },
        { title: 'Latest News & Updates', category: 'Blog', link: '/blog', icon: 'fa-newspaper-o' },
        { title: 'Dealing with Difficult People', category: 'Session', link: '/schedule', icon: 'fa-clock-o' },
        { title: 'V7 Digital Photo Printing', category: 'Workshop', link: '/schedule', icon: 'fa-camera' },
        { title: 'Beyond The Naked Eye', category: 'Keynote', link: '/schedule', icon: 'fa-eye' },
        { title: 'Influencing The Influencer', category: 'Panel', link: '/schedule', icon: 'fa-comments' },
      ].filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      setSearchResults(mockResults);
    } else {
      setSearchResults([]);
    }
    
    setTimeout(() => setIsSearching(false), 500);
  }

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  const isAuthenticated = !!user;
  const avatarLetter = user?.name?.[0]?.toUpperCase() || '?';

  return (
    <>
      <style>{`
        /* ============================================
           NAVBAR STYLES - CENTERED & RESPONSIVE
        ============================================ */
        
        /* Main Header - FIXED */
        .expo-navbar-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background: #ffffff;
          box-shadow: 0 2px 20px rgba(0, 0, 0, 0.08);
          z-index: 1000;
          transition: all 0.3s ease;
        }

        /* SPACER - PUSHES CONTENT BELOW FIXED NAVBAR */
        .expo-navbar-spacer {
          height: 80px;
          width: 100%;
          display: block;
        }

        @media (max-width: 768px) {
          .expo-navbar-spacer {
            height: 70px;
          }
        }

        .expo-navbar-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 80px;
        }

        @media (max-width: 768px) {
          .expo-navbar-container {
            height: 70px;
            padding: 0 20px;
          }
        }

        /* Logo */
        .expo-navbar-logo {
          flex-shrink: 0;
        }

        .expo-navbar-logo img {
          width: 100px;
          height: auto;
          transition: transform 0.3s ease;
        }

        .expo-navbar-logo img:hover {
          transform: scale(1.05);
        }

        /* Navigation Menu - CENTERED */
        .expo-navbar-menu {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .expo-navbar-nav {
          display: flex;
          align-items: center;
          list-style: none;
          margin: 0;
          padding: 0;
          gap: 8px;
        }

        .expo-nav-item {
          position: relative;
        }

        .expo-nav-link {
          display: flex;
          align-items: center;
          padding: 8px 20px;
          font-size: 15px;
          font-weight: 600;
          color: #4a4a5a;
          text-decoration: none;
          transition: all 0.3s ease;
          border-radius: 50px;
          letter-spacing: 0.3px;
        }

        .expo-nav-link:hover {
          color: #f44949;
          background: rgba(244, 73, 73, 0.08);
        }

        .expo-nav-item.active .expo-nav-link {
          color: #f44949;
          background: linear-gradient(135deg, rgba(238, 132, 37, 0.1), rgba(249, 72, 139, 0.1));
        }

        /* Dropdown Menu */
        .expo-nav-dropdown {
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%) translateY(10px);
          background: #ffffff;
          min-width: 200px;
          border-radius: 12px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
          z-index: 100;
          border: 1px solid #f0f0f0;
        }

        .expo-nav-item:hover .expo-nav-dropdown {
          opacity: 1;
          visibility: visible;
          transform: translateX(-50%) translateY(0);
        }

        .expo-nav-dropdown a {
          display: block;
          padding: 10px 20px;
          font-size: 14px;
          color: #4a4a5a;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .expo-nav-dropdown a:hover {
          background: rgba(244, 73, 73, 0.08);
          color: #f44949;
          padding-left: 25px;
        }

        /* Right Actions */
        .expo-navbar-actions {
          display: flex;
          align-items: center;
          gap: 15px;
          flex-shrink: 0;
        }

        /* Profile Avatar Button */
        .expo-profile-wrap {
          position: relative;
          display: inline-block;
        }

        .expo-avatar-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          font-family: "Work Sans", sans-serif;
        }

        .expo-avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: linear-gradient(120deg, #ee8425, #f9488b);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
          flex-shrink: 0;
          box-shadow: 0 4px 14px rgba(244, 73, 73, 0.3);
          transition: all 0.2s;
        }

        .expo-avatar-btn:hover .expo-avatar {
          transform: scale(1.06);
          box-shadow: 0 6px 20px rgba(244, 73, 73, 0.4);
        }

        .expo-avatar-info {
          display: flex;
          flex-direction: column;
          text-align: left;
          line-height: 1.2;
        }

        .expo-avatar-name {
          font-size: 14px;
          font-weight: 700;
          color: #171822;
          max-width: 110px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .expo-avatar-role {
          font-size: 11px;
          font-weight: 500;
          color: #f44949;
          text-transform: capitalize;
          letter-spacing: 0.3px;
        }

        .expo-caret {
          font-size: 11px;
          color: #a0a1b5;
          transition: transform 0.2s;
          margin-left: 2px;
        }

        .expo-caret.open { transform: rotate(180deg); }

        /* Dropdown */
        .expo-dropdown {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          width: 260px;
          background: #ffffff;
          border-radius: 14px;
          box-shadow: 0 12px 40px rgba(23, 24, 34, 0.14);
          border: 1px solid #ebebeb;
          z-index: 999;
          overflow: hidden;
          animation: expoDropIn 0.2s cubic-bezier(0.34, 1.4, 0.64, 1) forwards;
        }

        @keyframes expoDropIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .expo-drop-header {
          padding: 16px 18px 12px;
          border-bottom: 1px solid #f0f0f2;
        }

        .expo-drop-name {
          font-size: 15px;
          font-weight: 700;
          color: #171822;
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .expo-drop-email {
          font-size: 12px;
          color: #a0a1b5;
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 2px;
        }

        .expo-drop-role-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 8px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #f44949;
          background: rgba(244, 73, 73, 0.08);
          border: 1px solid rgba(244, 73, 73, 0.2);
          padding: 3px 10px;
          border-radius: 50px;
        }

        .expo-drop-items {
          padding: 8px 0;
        }

        .expo-drop-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 18px;
          font-size: 14px;
          font-weight: 500;
          color: #171822;
          text-decoration: none;
          transition: background 0.15s, color 0.15s;
          cursor: pointer;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
          font-family: "Work Sans", sans-serif;
        }

        .expo-drop-item i {
          width: 20px;
          text-align: center;
          font-size: 15px;
          color: #a0a1b5;
          transition: color 0.15s;
        }

        .expo-drop-item:hover {
          background: #f4f6f8;
          color: #f44949;
        }

        .expo-drop-item:hover i { color: #f44949; }

        .expo-drop-divider {
          height: 1px;
          background: #f0f0f2;
          margin: 4px 0;
        }

        .expo-drop-item.logout {
          color: #e03232;
        }

        .expo-drop-item.logout i { color: #f44949; }

        .expo-drop-item.logout:hover {
          background: rgba(244, 73, 73, 0.06);
          color: #c62828;
        }

        /* Login Button */
        .expo-login-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 24px;
          background: linear-gradient(145deg, #ee8425, #f9488b);
          color: #ffffff;
          border-radius: 50px;
          font-weight: 600;
          font-size: 14px;
          text-decoration: none;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(244, 73, 73, 0.3);
        }

        .expo-login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(244, 73, 73, 0.4);
        }

        /* Search Styles */
        .expo-search-container {
          position: relative;
          display: inline-block;
        }

        .expo-search-toggle {
          background: linear-gradient(120deg, #ee8425, #f9488b);
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(244, 73, 73, 0.3);
        }

        .expo-search-toggle:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 15px rgba(244, 73, 73, 0.4);
        }

        .expo-search-toggle.active {
          background: linear-gradient(120deg, #f9488b, #ee8425);
        }

        .expo-search-bar {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 15px;
          width: 380px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
          overflow: hidden;
          animation: expoSlideDown 0.3s ease;
          z-index: 1000;
          border: 1px solid rgba(244, 73, 73, 0.1);
        }

        @keyframes expoSlideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .expo-search-form {
          padding: 16px;
          border-bottom: 1px solid #f0f0f0;
        }

        .expo-search-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .expo-search-icon {
          position: absolute;
          left: 15px;
          color: #f44949;
          font-size: 16px;
          z-index: 1;
        }

        .expo-search-input {
          width: 100%;
          height: 48px;
          padding: 0 100px 0 45px;
          border: 2px solid #e5e5e5;
          border-radius: 30px;
          font-size: 15px;
          color: #171822;
          transition: all 0.3s ease;
          outline: none;
          background: #f8f9fa;
        }

        .expo-search-input:focus {
          border-color: #f44949;
          background: white;
          box-shadow: 0 0 0 4px rgba(244, 73, 73, 0.1);
        }

        .expo-search-clear {
          position: absolute;
          right: 80px;
          background: none;
          border: none;
          color: #a0a1b5;
          cursor: pointer;
          font-size: 16px;
          padding: 5px;
          border-radius: 50%;
          transition: all 0.3s ease;
        }

        .expo-search-clear:hover {
          color: #f44949;
        }

        .expo-search-submit {
          position: absolute;
          right: 5px;
          width: 70px;
          height: 38px;
          border: none;
          border-radius: 30px;
          background: linear-gradient(120deg, #ee8425, #f9488b);
          color: white;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .expo-search-submit:hover {
          transform: translateX(-2px);
          box-shadow: 0 4px 12px rgba(244, 73, 73, 0.3);
        }

        .expo-search-results {
          max-height: 350px;
          overflow-y: auto;
          padding: 8px;
        }

        .expo-search-result-item {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border-radius: 10px;
          transition: all 0.3s ease;
          cursor: pointer;
          text-decoration: none;
          color: inherit;
        }

        .expo-search-result-item:hover {
          background: #f8f9fa;
          transform: translateX(5px);
        }

        .expo-search-result-icon {
          width: 40px;
          height: 40px;
          background: linear-gradient(120deg, #ee8425, #f9488b);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 15px;
          color: white;
          flex-shrink: 0;
        }

        .expo-search-result-title {
          font-size: 14px;
          font-weight: 600;
          color: #171822;
        }

        .expo-search-result-category {
          font-size: 11px;
          color: #f44949;
          margin-top: 2px;
        }

        .expo-search-no-results {
          padding: 30px 20px;
          text-align: center;
          color: #6a6b7c;
        }

        .expo-search-no-results i {
          font-size: 40px;
          color: #f44949;
          opacity: 0.3;
          margin-bottom: 15px;
        }

        .expo-search-popular {
          padding: 15px 16px;
          background: #f8f9fa;
          border-top: 1px solid #f0f0f0;
        }

        .expo-search-popular-title {
          font-size: 12px;
          color: #6a6b7c;
          margin-bottom: 10px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .expo-search-popular-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .expo-search-popular-tag {
          background: white;
          border: 1px solid #e5e5e5;
          padding: 5px 15px;
          border-radius: 30px;
          font-size: 12px;
          color: #171822;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .expo-search-popular-tag:hover {
          background: linear-gradient(120deg, #ee8425, #f9488b);
          border-color: transparent;
          color: white;
        }

        .expo-search-popular-tag i {
          margin-right: 5px;
          font-size: 12px;
        }

        /* Mobile Menu Trigger */
        .expo-mobile-trigger {
          display: none;
          background: none;
          border: none;
          font-size: 24px;
          color: #171822;
          cursor: pointer;
          padding: 10px;
          transition: all 0.3s ease;
        }

        .expo-mobile-trigger:hover {
          color: #f44949;
        }

        /* Responsive Styles */
        @media (max-width: 1100px) {
          .expo-navbar-container {
            padding: 0 20px;
          }
          
          .expo-nav-link {
            padding: 8px 14px;
            font-size: 14px;
          }
        }

        @media (max-width: 992px) {
          .expo-navbar-menu {
            position: fixed;
            top: 80px;
            left: 0;
            right: 0;
            background: #ffffff;
            flex-direction: column;
            align-items: stretch;
            max-height: 0;
            overflow: hidden;
            transition: max-height 0.3s ease;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
            z-index: 999;
          }
          
          .expo-navbar-menu.open {
            max-height: 500px;
            overflow-y: auto;
          }
          
          .expo-navbar-nav {
            flex-direction: column;
            padding: 20px;
            gap: 10px;
          }
          
          .expo-nav-item {
            width: 100%;
          }
          
          .expo-nav-link {
            width: 100%;
            justify-content: center;
          }
          
          .expo-nav-dropdown {
            position: static;
            transform: none;
            opacity: 1;
            visibility: visible;
            box-shadow: none;
            border: none;
            padding-left: 30px;
            display: none;
          }
          
          .expo-nav-item:hover .expo-nav-dropdown {
            display: block;
          }
          
          .expo-mobile-trigger {
            display: block;
          }
        }

        @media (max-width: 768px) {
          .expo-navbar-container {
            height: 70px;
          }
          
          .expo-navbar-menu {
            top: 70px;
          }
          
          .expo-navbar-logo img {
            width: 80px;
          }
          
          .expo-avatar-info {
            display: none;
          }
          
          .expo-search-bar {
            position: fixed;
            top: 70px;
            left: 15px;
            right: 15px;
            width: auto;
          }
          
          .expo-dropdown {
            position: fixed;
            top: 70px;
            right: 15px;
            left: 15px;
            width: auto;
          }
        }

        @keyframes expoSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .expo-search-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.5);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: expoSpin 0.8s linear infinite;
        }
      `}</style>

      {/* Navbar Header - FIXED */}
      <header className="expo-navbar-header">
        <div className="expo-navbar-container">
          {/* Logo */}
          <div className="expo-navbar-logo">
            <Link to="/">
              <img src="img/Logo.png.png" alt="Logo" />
            </Link>
          </div>

          {/* Navigation Menu - CENTERED */}
          <div className={`expo-navbar-menu ${mobileMenuOpen ? 'open' : ''}`}>
            <ul className="expo-navbar-nav">
              <li className={`expo-nav-item ${activeLink === '/' || activeLink === '/home' ? 'active' : ''}`}>
                <Link to="/" className="expo-nav-link" onClick={() => handleSetActive('/')}>Home</Link>
              </li>
              <li className={`expo-nav-item ${activeLink === '/about' ? 'active' : ''}`}>
                <Link to="/about" className="expo-nav-link" onClick={() => handleSetActive('/about')}>About</Link>
              </li>
              <li className={`expo-nav-item ${activeLink === '/speakers' ? 'active' : ''}`}>
                <Link to="/speakers" className="expo-nav-link" onClick={() => handleSetActive('/speakers')}>Session</Link>
                {/* <ul className="expo-nav-dropdown">
                  <li><Link to="/speakers/jayden">Jayden</Link></li>
                  <li><Link to="/speakers/sara">Sara</Link></li>
                  <li><Link to="/speakers/emma">Emma</Link></li>
                  <li><Link to="/speakers/harriet">Harriet</Link></li>
                </ul> */}
              </li>
              <li className={`expo-nav-item ${activeLink === '/expos' ? 'active' : ''}`}>
                <Link to="/expos" className="expo-nav-link" onClick={() => handleSetActive('/expos')}>Our Expos</Link>
              </li>
              <li className={`expo-nav-item ${activeLink === '/schedule' ? 'active' : ''}`}>
                <Link to="/schedule" className="expo-nav-link" onClick={() => handleSetActive('/schedule')}>Schedule</Link>
              </li>
              <li className={`expo-nav-item ${activeLink === '/blog' ? 'active' : ''}`}>
                <Link to="/blog" className="expo-nav-link" onClick={() => handleSetActive('/blog')}>Blog</Link>
              </li>
              <li className={`expo-nav-item ${activeLink === '/contact' ? 'active' : ''}`}>
                <Link to="/contact" className="expo-nav-link" onClick={() => handleSetActive('/contact')}>Contacts</Link>
              </li>
            </ul>
          </div>

          {/* Right Actions */}
          <div className="expo-navbar-actions">
            {/* Search Button */}
            {/* <div className="expo-search-container" ref={searchRef}>
              <button
                className={`expo-search-toggle ${searchOpen ? 'active' : ''}`}
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Toggle search"
              >
                <i className={`fa fa-${searchOpen ? 'times' : 'search'}`} />
              </button>

              {searchOpen && (
                <div className="expo-search-bar">
                  <form onSubmit={handleSearch} className="expo-search-form">
                    <div className="expo-search-input-wrapper">
                      <i className="fa fa-search expo-search-icon" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        className="expo-search-input"
                        placeholder="Search sessions, speakers, topics..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          if (e.target.value === '') setSearchResults([]);
                        }}
                      />
                      {searchQuery && (
                        <button type="button" className="expo-search-clear" onClick={clearSearch}>
                          <i className="fa fa-times-circle" />
                        </button>
                      )}
                      <button type="submit" className="expo-search-submit" disabled={isSearching}>
                        {isSearching ? <div className="expo-search-spinner" /> : 'Go'}
                      </button>
                    </div>
                  </form>

                  {searchResults.length > 0 ? (
                    <div className="expo-search-results">
                      {searchResults.map((result, index) => (
                        <Link
                          key={index}
                          to={result.link}
                          className="expo-search-result-item"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            setSearchResults([]);
                          }}
                        >
                          <div className="expo-search-result-icon">
                            <i className={`fa ${result.icon}`} />
                          </div>
                          <div>
                            <div className="expo-search-result-title">{result.title}</div>
                            <div className="expo-search-result-category">{result.category}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : searchQuery && !isSearching ? (
                    <div className="expo-search-no-results">
                      <i className="fa fa-search" />
                      <p>No results found for "{searchQuery}"</p>
                      <p style={{ fontSize: '13px', color: '#a0a1b5' }}>Try different keywords</p>
                    </div>
                  ) : (
                    <div className="expo-search-popular">
                      <div className="expo-search-popular-title">Popular Searches</div>
                      <div className="expo-search-popular-tags">
                        {[
                          { text: 'Schedule', icon: 'fa-calendar' },
                          { text: 'Speakers', icon: 'fa-users' },
                          { text: 'Tickets', icon: 'fa-ticket' },
                          { text: 'Workshops', icon: 'fa-cog' },
                          { text: 'Location', icon: 'fa-map-marker' }
                        ].map((item, index) => (
                          <button
                            key={index}
                            className="expo-search-popular-tag"
                            onClick={() => {
                              setSearchQuery(item.text);
                              handleSearch(new Event('submit'));
                            }}
                          >
                            <i className={`fa ${item.icon}`} /> {item.text}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div> */}

            {/* Auth Area */}
            {isAuthenticated ? (
              <div className="expo-profile-wrap" ref={dropdownRef}>
                <button className="expo-avatar-btn" onClick={() => setDropdownOpen(o => !o)}>
                  <div className="expo-avatar">{avatarLetter}</div>
                  <div className="expo-avatar-info">
                    <span className="expo-avatar-name">{user.name}</span>
                    <span className="expo-avatar-role">{user.role}</span>
                  </div>
                  <i className={`fa fa-chevron-down expo-caret${dropdownOpen ? ' open' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="expo-dropdown">
                    <div className="expo-drop-header">
                      <span className="expo-drop-name">{user.name}</span>
                      <span className="expo-drop-email">{user.email}</span>
                      <span className="expo-drop-role-badge">
                        <i className={`fa ${user.role === 'exhibitor' ? 'fa-building' : user.role === 'admin' ? 'fa-shield' : 'fa-user'}`} />
                        {user.role}
                      </span>
                    </div>
                    <div className="expo-drop-items">
                      <Link to={dashboardPath(user.role)} className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                        <i className="fa fa-th-large" /> Dashboard
                      </Link>
                      <Link to="/exhibitor/profile" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                        <i className="fa fa-user-circle" /> My Profile
                      </Link>
                      {user.role === 'exhibitor' && (
                        <>
                          <Link to="/my-booth" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-map-marker" /> My Booth
                          </Link>
                          <Link to="/my-applications" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-file-text-o" /> My Applications
                          </Link>
                          <Link to="/exhibitor/sessions" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-calendar" /> My Sessions
                          </Link>
                        </>
                      )}
                      {user.role === 'attendee' && (
                        <>
                          <Link to="/my-tickets" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-ticket" /> My Tickets
                          </Link>
                          <Link to="/my-sessions" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-calendar-check-o" /> Booked Sessions
                          </Link>
                        </>
                      )}
                      {user.role === 'admin' && (
                        <>
                          <Link to="/admin/exhibitors" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-users" /> Manage Exhibitors
                          </Link>
                          <Link to="/admin/booths" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-map" /> Manage Booths
                          </Link>
                          <Link to="/admin/expos" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                            <i className="fa fa-calendar" /> Manage Expos
                          </Link>
                        </>
                      )}
                      <Link to="/settings" className="expo-drop-item" onClick={() => setDropdownOpen(false)}>
                        <i className="fa fa-cog" /> Settings
                      </Link>
                      <div className="expo-drop-divider" />
                      <button className="expo-drop-item logout" onClick={handleLogout}>
                        <i className="fa fa-sign-out" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="expo-login-btn">
                <i className="fa fa-ticket" /> Login
              </Link>
            )}

            {/* Mobile Menu Trigger */}
            <button className="expo-mobile-trigger" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <i className={`fa fa-${mobileMenuOpen ? 'times' : 'bars'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* SPACER - This pushes all content below the fixed navbar */}
      <div className="expo-navbar-spacer"></div>
    </>
  );
}

export default Navbar;