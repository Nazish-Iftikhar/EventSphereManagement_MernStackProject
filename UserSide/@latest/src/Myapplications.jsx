import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './assets/MyApplications.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// ─── Auth helpers ─────────────────────────────────────────────────────────────
function getUser() {
  try {
    const localUser = localStorage.getItem('user');
    if (localUser) {
      return JSON.parse(localUser);
    }
    const sessionUser = sessionStorage.getItem('user');
    if (sessionUser) {
      return JSON.parse(sessionUser);
    }
    return null;
  } catch { 
    return null; 
  }
}

function getToken() {
  return localStorage.getItem('token') || sessionStorage.getItem('token') || '';
}

// Helper to get user ID (handles both _id and id)
function getUserId(userObj) {
  if (!userObj) return null;
  return userObj._id || userObj.id || null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmt(d) {
  return d
    ? new Date(d).toLocaleDateString('en-US', {
        day: 'numeric', month: 'short', year: 'numeric',
      })
    : '—';
}

function fmtFull(d) {
  return d
    ? new Date(d).toLocaleString('en-US', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : '—';
}

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS = {
  approved: {
    label: 'Approved',
    icon:  'fa-check-circle',
    cls:   'ma-s-approved',
  },
  pending: {
    label: 'Pending Review',
    icon:  'fa-clock-o',
    cls:   'ma-s-pending',
  },
  rejected: {
    label: 'Rejected',
    icon:  'fa-times-circle',
    cls:   'ma-s-rejected',
  },
};

function getStatus(app) {
  // If approved is true -> approved
  // If approved is false -> rejected (since it was reviewed and denied)
  // If approved is undefined/null -> pending
  if (app.approved === true) return 'approved';
  if (app.approved === false) return 'rejected';
  return 'pending';
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ app }) {
  const s = STATUS[getStatus(app)];
  return (
    <span className={`ma-badge ${s.cls}`}>
      <i className={`fa ${s.icon}`} /> {s.label}
    </span>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
function MyApplications() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [apps,         setApps]         = useState([]);
  const [filtered,     setFiltered]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [search,       setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expanded,     setExpanded]     = useState(null); // _id of open detail card

  // ── Auth guard ─────────────────────────────────────────────────────────────
  useEffect(() => {
    function checkAuth() {
      const currentUser = getUser();
      const token = getToken();
      
      console.log("MyApps - Auth check - User:", currentUser);
      
      if (!currentUser || !token) {
        console.log("MyApps - No user or token, redirecting to login");
        navigate("/login");
        return false;
      }
      
      if (currentUser.role !== "exhibitor") {
        console.log("MyApps - User role is not exhibitor:", currentUser.role);
        navigate("/");
        return false;
      }
      
      // Normalize user object to have _id
      const normalizedUser = {
        ...currentUser,
        _id: currentUser._id || currentUser.id
      };
      
      setUser(normalizedUser);
      setIsAuthenticated(true);
      return true;
    }
    
    checkAuth();
  }, [navigate]);

  // ── Fetch my applications ──────────────────────────────────────────────────
  const fetchApps = useCallback(() => {
    const userId = getUserId(user);
    if (!userId) return;
    
    setLoading(true);
    setError('');
    
    axios
      .get(`${API_BASE}/exhibitor/list`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      })
      .then((r) => {
        const allApps = r.data.data || r.data || [];
        const allList = Array.isArray(allApps) ? allApps : [];
        
        // Filter to get only this user's applications
        const mine = allList.filter((app) => {
          const appUserId = app.user?._id || app.user;
          return appUserId?.toString() === userId?.toString();
        });
        
        // Sort newest first
        mine.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        console.log("MyApps - Filtered applications:", mine);
        setApps(mine);
      })
      .catch((err) => {
        console.error("MyApps - Error fetching applications:", err);
        setError('Failed to load applications. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [user]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { 
    if (isAuthenticated && user) {
      fetchApps(); 
    }
  }, [isAuthenticated, user, fetchApps]);

  // ── Filter ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    let result = [...apps];
    if (statusFilter !== 'all') result = result.filter(a => getStatus(a) === statusFilter);
    const q = search.trim().toLowerCase();
    if (q) result = result.filter(a =>
      a.companyName?.toLowerCase().includes(q) ||
      a.expo?.title?.toLowerCase().includes(q) ||
      a.expo?.location?.toLowerCase().includes(q) ||
      a.contactEmail?.toLowerCase().includes(q)
    );
    setFiltered(result);
  }, [apps, search, statusFilter]);

  // ── Counts ─────────────────────────────────────────────────────────────────
  const counts = {
    all:      apps.length,
    approved: apps.filter(a => getStatus(a) === 'approved').length,
    pending:  apps.filter(a => getStatus(a) === 'pending').length,
    rejected: apps.filter(a => getStatus(a) === 'rejected').length,
  };

  // ── Don't render until authenticated ────────────────────────────────────────
  if (!isAuthenticated || !user) {
    return (
      <div className="ma-page">
        <div className="ma-state">
          <i className="fa fa-spinner fa-spin" />
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="ma-page">

      {/* ── Hero ── */}
      <div className="ma-hero">
        <div className="ma-hero-blobs">
          <div className="ma-blob-1" /><div className="ma-blob-2" />
        </div>
        <div className="ma-hero-inner">
          <nav className="ma-crumb">
            <Link to="/exhibitor-dashboard">Dashboard</Link>
            <i className="fa fa-chevron-right" />
            <span>My Applications</span>
          </nav>
          <h1>My Applications</h1>
          <p>Track the status of all your expo booth applications</p>
        </div>
      </div>

      <div className="ma-container">

        {/* ── Stats row ── */}
        <div className="ma-stats">
          {[
            { key: 'all',      icon: 'fa-file-text-o',  label: 'Total',    color: 'blue'  },
            { key: 'pending',  icon: 'fa-clock-o',      label: 'Pending',  color: 'amber' },
            { key: 'approved', icon: 'fa-check-circle', label: 'Approved', color: 'green' },
            { key: 'rejected', icon: 'fa-times-circle', label: 'Rejected', color: 'red'   },
          ].map(({ key, icon, label, color }) => (
            <button
              key={key}
              className={`ma-stat ${statusFilter === key ? 'active' : ''} ma-stat-${color}`}
              onClick={() => setStatusFilter(key)}
            >
              <div className="ma-stat-icon"><i className={`fa ${icon}`} /></div>
              <div>
                <span className="ma-stat-val">{counts[key]}</span>
                <span className="ma-stat-label">{label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* ── Search + filter bar ── */}
        <div className="ma-toolbar">
          <div className="ma-search">
            <i className="fa fa-search" />
            <input
              type="text"
              placeholder="Search expo, company, location…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="ma-search-clear" onClick={() => setSearch('')}>
                <i className="fa fa-times" />
              </button>
            )}
          </div>

          <div className="ma-filter-pills">
            {['all','pending','approved','rejected'].map(k => (
              <button
                key={k}
                className={`ma-pill-btn${statusFilter === k ? ' active' : ''}`}
                onClick={() => setStatusFilter(k)}
              >
                {k.charAt(0).toUpperCase() + k.slice(1)}
                {counts[k] > 0 && <span className="ma-pill-count">{counts[k]}</span>}
              </button>
            ))}
          </div>

          <button className="ma-refresh-btn" onClick={fetchApps} disabled={loading} title="Refresh">
            <i className={`fa fa-refresh${loading ? ' fa-spin' : ''}`} />
          </button>
        </div>

        {/* ── Content ── */}
        {loading ? (
          <div className="ma-state">
            <i className="fa fa-spinner fa-spin" />
            <p>Loading your applications…</p>
          </div>

        ) : error ? (
          <div className="ma-error">
            <i className="fa fa-exclamation-circle" />
            <span>{error}</span>
            <button onClick={fetchApps}><i className="fa fa-refresh" /> Retry</button>
          </div>

        ) : filtered.length === 0 ? (
          <div className="ma-state">
            <div className="ma-state-icon">
              <i className={search ? 'fa fa-search' : 'fa fa-file-text-o'} />
            </div>
            <p className="ma-state-title">
              {search
                ? `No results for "${search}"`
                : statusFilter !== 'all'
                  ? `No ${statusFilter} applications`
                  : 'No applications yet'}
            </p>
            <p className="ma-state-sub">
              {!search && statusFilter === 'all' &&
                'Head to the dashboard to browse and apply to expo events.'}
            </p>
            {!search && statusFilter === 'all' && (
              <Link to="/exhibitor-dashboard" className="ma-cta-btn">
                <i className="fa fa-search" /> Browse Expos
              </Link>
            )}
            {(search || statusFilter !== 'all') && (
              <button className="ma-ghost-btn"
                onClick={() => { setSearch(''); setStatusFilter('all'); }}>
                Clear filters
              </button>
            )}
          </div>

        ) : (
          <div className="ma-list">
            {filtered.map((app) => {
              const status   = getStatus(app);
              const isOpen   = expanded === app._id;
              const hasExpo  = !!app.expo;

              return (
                <div
                  key={app._id}
                  className={`ma-card${isOpen ? ' open' : ''} ma-card-${status}`}
                >
                  {/* ── Card header (always visible) ── */}
                  <div
                    className="ma-card-head"
                    onClick={() => setExpanded(isOpen ? null : app._id)}
                  >
                    {/* Company logo / avatar */}
                    <div className="ma-card-logo">
                      {app.logo
                        ? <img src={app.logo} alt={app.companyName}
                            onError={e => { 
                              e.target.style.display='none'; 
                              if(e.target.nextSibling) e.target.nextSibling.style.display='flex';
                            }} />
                        : null}
                      <span style={{ display: app.logo ? 'none' : 'flex' }}>
                        {app.companyName?.[0]?.toUpperCase() || 'C'}
                      </span>
                    </div>

                    {/* Main info */}
                    <div className="ma-card-info">
                      <div className="ma-card-top-row">
                        <span className="ma-card-company">{app.companyName}</span>
                        <StatusBadge app={app} />
                      </div>

                      {/* Expo name + dates */}
                      {hasExpo ? (
                        <div className="ma-card-expo-row">
                          <i className="fa fa-calendar" />
                          <span className="ma-card-expo-name">{app.expo.title}</span>
                          {app.expo.location && (
                            <>
                              <span className="ma-card-dot">·</span>
                              <i className="fa fa-map-marker" />
                              <span>{app.expo.location}</span>
                            </>
                          )}
                          {app.expo.startDate && (
                            <>
                              <span className="ma-card-dot">·</span>
                              <span>{fmt(app.expo.startDate)} – {fmt(app.expo.endDate)}</span>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="ma-card-expo-row ma-muted">
                          <i className="fa fa-calendar-o" /> Expo details not available
                        </div>
                      )}

                      {/* Applied date */}
                      <div className="ma-card-applied">
                        <i className="fa fa-paper-plane" /> Applied {fmt(app.createdAt)}
                      </div>
                    </div>

                    {/* Expand chevron */}
                    <div className={`ma-chevron${isOpen ? ' open' : ''}`}>
                      <i className="fa fa-chevron-down" />
                    </div>
                  </div>

                  {/* ── Expanded detail body ── */}
                  {isOpen && (
                    <div className="ma-card-body">

                      {/* Status timeline */}
                      <div className="ma-timeline">
                        <div className="ma-tl-item done">
                          <div className="ma-tl-dot"><i className="fa fa-paper-plane" /></div>
                          <div className="ma-tl-text">
                            <strong>Application Submitted</strong>
                            <span>{fmtFull(app.createdAt)}</span>
                          </div>
                        </div>
                        <div className="ma-tl-line" />
                        <div className={`ma-tl-item${status !== 'pending' ? ' done' : ' active'}`}>
                          <div className="ma-tl-dot">
                            <i className={`fa ${status === 'approved' ? 'fa-check' : status === 'rejected' ? 'fa-times' : 'fa-clock-o'}`} />
                          </div>
                          <div className="ma-tl-text">
                            <strong>Admin Review</strong>
                            <span>
                              {status === 'approved' ? 'Approved by admin' :
                               status === 'rejected' ? 'Rejected by admin' :
                               'Waiting for admin review…'}
                            </span>
                          </div>
                        </div>
                        {status === 'approved' && (
                          <>
                            <div className="ma-tl-line" />
                            <div className="ma-tl-item done">
                              <div className="ma-tl-dot"><i className="fa fa-star" /></div>
                              <div className="ma-tl-text">
                                <strong>You're In!</strong>
                                <span>Your booth is confirmed for this expo.</span>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="ma-detail-grid">

                        {/* Left column — company details */}
                        <div className="ma-detail-col">
                          <div className="ma-detail-section-title">Company Details</div>

                          <div className="ma-detail-rows">
                            <div className="ma-detail-row">
                              <span className="ma-detail-lbl"><i className="fa fa-building" /> Company</span>
                              <span className="ma-detail-val">{app.companyName}</span>
                            </div>
                            {app.contactEmail && (
                              <div className="ma-detail-row">
                                <span className="ma-detail-lbl"><i className="fa fa-envelope" /> Email</span>
                                <a href={`mailto:${app.contactEmail}`} className="ma-detail-val ma-link">{app.contactEmail}</a>
                              </div>
                            )}
                            {app.contactPhone && (
                              <div className="ma-detail-row">
                                <span className="ma-detail-lbl"><i className="fa fa-phone" /> Phone</span>
                                <span className="ma-detail-val">{app.contactPhone}</span>
                              </div>
                            )}
                          </div>

                          {/* Products / services */}
                          {app.products?.length > 0 && (
                            <div style={{ marginTop: '16px' }}>
                              <div className="ma-detail-section-title">Products &amp; Services</div>
                              <div className="ma-tags">
                                {app.products.map((p, i) => (
                                  <span key={i} className="ma-tag">{p}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Right column — expo details */}
                        <div className="ma-detail-col">
                          <div className="ma-detail-section-title">Expo Details</div>

                          {hasExpo ? (
                            <div className="ma-detail-rows">
                              <div className="ma-detail-row">
                                <span className="ma-detail-lbl"><i className="fa fa-calendar" /> Expo</span>
                                <span className="ma-detail-val">{app.expo.title}</span>
                              </div>
                              {app.expo.location && (
                                <div className="ma-detail-row">
                                  <span className="ma-detail-lbl"><i className="fa fa-map-marker" /> Location</span>
                                  <span className="ma-detail-val">{app.expo.location}</span>
                                </div>
                              )}
                              {app.expo.startDate && (
                                <div className="ma-detail-row">
                                  <span className="ma-detail-lbl"><i className="fa fa-calendar-o" /> Dates</span>
                                  <span className="ma-detail-val">{fmt(app.expo.startDate)} – {fmt(app.expo.endDate)}</span>
                                </div>
                              )}
                              {app.expo.theme && (
                                <div className="ma-detail-row">
                                  <span className="ma-detail-lbl"><i className="fa fa-tag" /> Theme</span>
                                  <span className="ma-detail-val">{app.expo.theme}</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="ma-muted" style={{ fontSize: '13px' }}>Expo details unavailable</p>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      {app.description && (
                        <div style={{ marginTop: '20px' }}>
                          <div className="ma-detail-section-title">About Your Company</div>
                          <p className="ma-desc">{app.description}</p>
                        </div>
                      )}

                      {/* Status-specific CTA */}
                      <div className="ma-card-footer">
                        {status === 'approved' && (
                          <div className="ma-cta-approved">
                            <i className="fa fa-check-circle" />
                            <span>You're approved! Get ready to set up your booth.</span>
                          </div>
                        )}
                        {status === 'pending' && (
                          <div className="ma-cta-pending">
                            <i className="fa fa-clock-o" />
                            <span>Your application is under review. We'll notify you once a decision is made.</span>
                          </div>
                        )}
                        {status === 'rejected' && (
                          <div className="ma-cta-rejected">
                            <i className="fa fa-times-circle" />
                            <span>This application was not approved. You can apply to other expos.</span>
                            <Link to="/exhibitor-dashboard" className="ma-reapply-btn">
                              <i className="fa fa-search" /> Browse Other Expos
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Apply to more CTA */}
        {!loading && apps.length > 0 && (
          <div className="ma-bottom-cta">
            <div>
              <strong>Looking for more expo opportunities?</strong>
              <p>Browse all available events and submit new applications.</p>
            </div>
            <Link to="/exhibitor" className="ma-cta-btn">
              <i className="fa fa-search" /> Browse Expos
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default MyApplications;