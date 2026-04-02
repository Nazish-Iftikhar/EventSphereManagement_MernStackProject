// // export default SpeakerSection;
// import React, { useState } from 'react';
// import { Link } from 'react-router-dom';

// const SpeakerSection = () => {
//   const [email, setEmail] = useState('');
//   const [visibleSpeakers, setVisibleSpeakers] = useState(6);

//   const speakersData = [
//     {
//       id: 1,
//       name: "Jayden Gill",
//       role: "Speaker",
//       image: "/img/speakers/speaker-1.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 2,
//       name: "Mary Jane",
//       role: "Speaker",
//       image: "/img/speakers/speaker-2.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 3,
//       name: "Jack Human",
//       role: "Manager",
//       image: "/img/speakers/speaker-3.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 4,
//       name: "Sara Brudt",
//       role: "Speaker",
//       image: "/img/speakers/speaker-4.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 5,
//       name: "Emma Sandoval",
//       role: "CEO",
//       image: "/img/speakers/speaker-5.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 6,
//       name: "Harriet Freeman",
//       role: "Marketing Manager",
//       image: "/img/speakers/speaker-6.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 7,
//       name: "Michael Chen",
//       role: "Tech Lead",
//       image: "/img/speakers/speaker-7.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 8,
//       name: "Sarah Williams",
//       role: "Design Director",
//       image: "/img/speakers/speaker-8.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     },
//     {
//       id: 9,
//       name: "David Johnson",
//       role: "Product Manager",
//       image: "/img/speakers/speaker-9.jpg",
//       description: "Businesses often become known today through effective marketing. The marketing may be in the form of a regular news item or half column society news in the Sunday newspaper."
//     }
//   ];

//   const handleSubscribe = (e) => {
//     e.preventDefault();
//     console.log('Subscribed:', email);
//     setEmail('');
//     alert('Thank you for subscribing!');
//   };

//   const handleLoadMore = () => {
//     setVisibleSpeakers(prev => prev + 3);
//   };

//   return (
//     <>
//       {/* Breadcrumb Section Begin */}
//       <section className="breadcrumb-section">
//         <div className="container">
//           <div className="row">
//             <div className="col-lg-12">
//               <div className="breadcrumb-text">
//                 <h2>Feature Speakers</h2>
//                 <div className="bt-option">
//                   <Link to="/">Home</Link>
//                   <span>Our Speakers</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>
//       {/* Breadcrumb Section End */}

//       {/* Speaker Section Begin */}
//       <section className="speaker-section spad">
//         <div className="container">
//           <div className="row">
//             {speakersData.slice(0, visibleSpeakers).map(speaker => (
//               <div key={speaker.id} className="col-sm-6">
//                 <div className="speaker-item">
//                   <div className="row">
//                     <div className="col-lg-6">
//                       <div className="si-pic">
//                         <img src={speaker.image} alt={speaker.name} />
//                       </div>
//                     </div>
//                     <div className="col-lg-6">
//                       <div className="si-text">
//                         <div className="si-title">
//                           <h4>{speaker.name}</h4>
//                           <span>{speaker.role}</span>
//                         </div>
//                         <div className="si-social">
//                           <a href="#"><i className="fa fa-facebook" /></a>
//                           <a href="#"><i className="fa fa-twitter" /></a>
//                           <a href="#"><i className="fa fa-google-plus" /></a>
//                         </div>
//                         <p>{speaker.description}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
          
//           {visibleSpeakers < speakersData.length && (
//             <div className="load-more">
//               <a 
//                 href="#" 
//                 className="primary-btn"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   handleLoadMore();
//                 }}
//               >
//                 Load More
//               </a>
//             </div>
//           )}
//         </div>
//       </section>
//       {/* Speaker Section End */}

//       {/* Newsletter Section Begin */}
//       <section className="newslatter-section about-newslatter">
//         <div className="container">
//           <div 
//             className="newslatter-inner set-bg" 
//             style={{ backgroundImage: 'url(/img/newslatter-bg.jpg)' }}
//           >
//             <div className="ni-text">
//               <h3>Subscribe Newsletter</h3>
//               <p>Subscribe to our newsletter and don't miss anything</p>
//             </div>
//             <form onSubmit={handleSubscribe} className="ni-form">
//               <input 
//                 type="email" 
//                 placeholder="Your email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 required
//               />
//               <button type="submit">Subscribe</button>
//             </form>
//           </div>
//         </div>
//       </section>
//       {/* Newsletter Section End */}

//       {/* Contact Section Begin */}
//       <section className="contact-section spad">
//         <div className="container">
//           <div className="row">
//             <div className="col-lg-6">
//               <div className="section-title">
//                 <h2>Location</h2>
//                 <p>Get directions to our event center</p>
//               </div>
//               <div className="cs-text">
//                 <div className="ct-address">
//                   <span>Address:</span>
//                   <p>01 Pascale Springs Apt. 339, NY City <br />United State</p>
//                 </div>
//                 <ul>
//                   <li>
//                     <span>Phone:</span>
//                     (+12)-345-67-8910
//                   </li>
//                   <li>
//                     <span>Email:</span>
//                     info.colorlib@gmail.com
//                   </li>
//                 </ul>
//                 <div className="ct-links">
//                   <span>Website:</span>
//                   <p>https://conference.colorlib.com</p>
//                 </div>
//               </div>
//             </div>
//             <div className="col-lg-6">
//               <div className="cs-map">
//                 <iframe
//                   src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d52901.38789495531!2d-118.19465514866786!3d34.03523211493029!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2cf71ad83ff9f%3A0x518b28657f4543b7!2sEast%20Los%20Angeles%2C%20CA%2C%20USA!5e0!3m2!1sen!2sbd!4v1579763856144!5m2!1sen!2sbd"
//                   height="400"
//                   style={{ border: 0 }}
//                   allowFullScreen
//                   title="Google Maps"
//                 />
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>
//       {/* Contact Section End */}
//     </>
//   );
// };

// export default SpeakerSection;


// export default SessionSection;

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './assets/Sessions.css';

const SessionSection = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [visibleSessions, setVisibleSessions] = useState(6);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpo, setSelectedExpo] = useState('all');
  const [expos, setExpos] = useState([]);
  const [registeredSessions, setRegisteredSessions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Check if user is logged in
  const isLoggedIn = () => {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  };

  // Get user role from token/storage
  // const getUserRole = () => {
  //   const user = JSON.parse(localStorage.getItem('user') || '{}');
  //   return user.role;
  // };

  // Get user role from token/storage
  // Get user role from token/storage
  const getUserRole = () => {
    try {
      // First check localStorage
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        // If not in localStorage, check sessionStorage
        const sessionUserStr = sessionStorage.getItem('user');
        if (!sessionUserStr) return null;

        const sessionUser = JSON.parse(sessionUserStr);
        console.log('User from sessionStorage:', sessionUser);
        return sessionUser?.role || null;
      }

      const user = JSON.parse(userStr);
      console.log('User from localStorage:', user);
      return user?.role || null;
    } catch (error) {
      console.error('Error parsing user:', error);
      return null;
    }
  };

  useEffect(() => {
    fetchSessions();
    if (isLoggedIn()) {
      fetchRegisteredSessions();
    }
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3000/api/session/list');
      const sessionsData = response.data.data || [];
      setSessions(sessionsData);

      const uniqueExpos = [...new Map(
        sessionsData.map(session => [session.expo?._id, session.expo])
      ).values()].filter(Boolean);

      setExpos(uniqueExpos);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegisteredSessions = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/session/my-registrations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRegisteredSessions(response.data.data || []);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  // style for register alert
  // Add this function at the top of your component
  const showNotification = (message, type = 'success') => {
    // Create a temporary notification div
    const notification = document.createElement('div');
    notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 25px;
    background: ${type === 'success' ? 'linear-gradient(135deg, #ee8425, #f9488b)' : '#f44336'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    z-index: 9999;
    font-size: 14px;
    font-weight: 500;
    animation: slideIn 0.3s ease;
  `;

    // Add icon based on type
    const icon = type === 'success' ? '✓' : '✗';
    notification.innerHTML = `${icon} ${message}`;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  };

  // Add these styles to your existing CSS (add in Sessions.css)
  const style = document.createElement('style');
  style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
  document.head.appendChild(style);



  // const handleRegisterClick = (session) => {
  //   if (!isLoggedIn()) {
  //     localStorage.setItem('redirectAfterLogin', JSON.stringify({
  //       path: '/sessions',
  //       action: 'register',
  //       sessionId: session._id
  //     }));
  //     navigate('/signup?role=attendee&redirect=sessions');
  //   } else {
  //     const userRole = getUserRole();
  //     if (userRole === 'attendee') {
  //       registerForSession(session._id);
  //     } else {
  //       alert('Only attendees can register for sessions. Please sign in with an attendee account.');
  //     }
  //   }
  // };

  const handleRegisterClick = (session) => {
    console.log('Register clicked - Checking login status...');

    if (!isLoggedIn()) {
      console.log('User not logged in, redirecting to signup');
      localStorage.setItem('redirectAfterLogin', JSON.stringify({
        path: '/sessions',
        action: 'register',
        sessionId: session._id
      }));
      navigate('/signup?role=attendee&redirect=sessions');
    } else {
      console.log('User is logged in, checking role...');
      const userRole = getUserRole();
      console.log('User role from storage:', userRole);
      console.log('User data from localStorage:', localStorage.getItem('user'));

      if (userRole === 'attendee') {
        console.log('User is attendee, proceeding with registration');
        registerForSession(session._id);
      } else {
        console.log('User is not attendee, showing alert');
        alert(`Only attendees can register for sessions. Your current role is: ${userRole || 'unknown'}. Please sign in with an attendee account.`);
      }
    }
  };

  const registerForSession = async (sessionId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await axios.post('http://localhost:3000/api/session/register',
        { sessionId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showNotification('Successfully registered for session! Check your email for confirmation.', 'success');
      fetchRegisteredSessions();
    } catch (error) {
      console.error('Error registering for session:', error);
      showNotification('✗ ' + (error.response?.data?.message || 'Failed to register for session'), 'error');
    }
  };

  const handleUnregister = async (sessionId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await axios.delete(`http://localhost:3000/api/session/unregister/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showNotification('Successfully unregistered from session. Confirmation email sent.', 'success');
      fetchRegisteredSessions();
    } catch (error) {
      console.error('Error unregistering:', error);
      showNotification('✗ ' + (error.response?.data?.message || 'Failed to unregister from session'), 'error');
    }
  };
  const isSessionRegistered = (sessionId) => {
    return registeredSessions.some(s => s._id === sessionId);
  };

  const getSessionStatus = (startTime, endTime) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (now < start) return 'upcoming';
    if (now > end) return 'ended';
    return 'live';
  };

  // Filter sessions by expo and search term
  const filteredSessions = sessions.filter(session => {
    const matchesExpo = selectedExpo === 'all' || session.expo?._id === selectedExpo;
    const matchesSearch = searchTerm === '' ||
      session.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.speaker?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.topic?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesExpo && matchesSearch;
  });

  const handleSubscribe = (e) => {
    e.preventDefault();
    console.log('Subscribed:', email);
    setEmail('');
    alert('Thank you for subscribing to session updates!');
  };

  const handleLoadMore = () => {
    setVisibleSessions(prev => prev + 3);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'TBA';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      {/* Breadcrumb Section */}
      <section className="session-breadcrumb">
        <div className="container">
          <div className="breadcrumb-content">
            <h2>Conference Sessions</h2>
            <div className="breadcrumb-links">
              <Link to="/">Home</Link>
              <i className="fa fa-chevron-right"></i>
              <span>All Sessions</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="session-filters">
        <div className="container">
          <div className="filter-wrapper">
            <div className="filter-header">
              <i className="fa fa-filter"></i>
              <h3>Filter Sessions</h3>
            </div>

            <div className="filter-tabs">
              <button
                className={`filter-tab ${selectedExpo === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedExpo('all')}
              >
                <i className="fa fa-calendar"></i>
                All Sessions
              </button>
              {expos.map(expo => (
                <button
                  key={expo._id}
                  className={`filter-tab ${selectedExpo === expo._id ? 'active' : ''}`}
                  onClick={() => setSelectedExpo(expo._id)}
                >
                  <i className="fa fa-tag"></i>
                  {expo.title}
                </button>
              ))}
            </div>

            <div className="filter-search">
              <i className="fa fa-search"></i>
              <input
                type="text"
                placeholder="Search sessions by title, speaker, or topic..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  className="clear-search"
                  onClick={() => setSearchTerm('')}
                >
                  <i className="fa fa-times"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sessions Section */}
      <section className="sessions-section">
        <div className="container">
          <div className="section-header">
            <div className="stats-badge">
              <i className="fa fa-calendar-check-o"></i>
              <span>{filteredSessions.length} Sessions Available</span>
            </div>
            <h2>Explore Sessions</h2>
            <p>Find and register for the sessions that interest you</p>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading amazing sessions...</p>
            </div>
          ) : (
            <>
              {filteredSessions.length > 0 ? (
                <div className="sessions-grid">
                  {filteredSessions.slice(0, visibleSessions).map(session => {
                    const status = getSessionStatus(session.startTime, session.endTime);
                    const isRegistered = isSessionRegistered(session._id);

                    return (
                      <div key={session._id} className="session-card">
                        <div className="session-badge">
                          <span className={`badge ${status}`}>
                            {status === 'live' && <i className="fa fa-circle"></i>}
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </span>
                        </div>

                        <div className="session-header">
                          <h3 className="session-title">{session.title}</h3>
                          {session.expo && (
                            <div className="session-expo">
                              <i className="fa fa-calendar"></i>
                              {session.expo.title}
                            </div>
                          )}
                        </div>

                        <div className="session-details">
                          {session.speaker && (
                            <div className="detail-item">
                              <i className="fa fa-user detail-icon"></i>
                              <div className="detail-content">
                                <strong>Speaker:</strong>
                                <span className="speaker-name"> {session.speaker}</span>
                              </div>
                            </div>
                          )}

                          {session.topic && (
                            <div className="detail-item">
                              <i className="fa fa-tag detail-icon"></i>
                              <div className="detail-content">
                                <strong>Topic:</strong> {session.topic}
                              </div>
                            </div>
                          )}

                          {session.location && (
                            <div className="detail-item">
                              <i className="fa fa-map-marker detail-icon"></i>
                              <div className="detail-content">
                                <strong>Location:</strong> {session.location}
                              </div>
                            </div>
                          )}

                          {(session.startTime || session.endTime) && (
                            <div className="detail-item">
                              <i className="fa fa-clock-o detail-icon"></i>
                              <div className="detail-content">
                                <strong>Time:</strong>
                                <div>{formatDateTime(session.startTime)} - {formatDateTime(session.endTime)}</div>
                              </div>
                            </div>
                          )}
                        </div>

                        {session.capacity && (
                          <div className="session-meta">
                            <div className="meta-item">
                              <i className="fa fa-users"></i>
                              <span>{session.registeredCount || 0}/{session.capacity}</span>
                            </div>
                            <div className="capacity-bar">
                              <div
                                className="capacity-fill"
                                style={{ width: `${((session.registeredCount || 0) / session.capacity) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        )}

                        <div className="session-actions">
                          {isRegistered ? (
                            <button
                              onClick={() => handleUnregister(session._id)}
                              className="btn btn-danger"
                            >
                              {/* <i className="fa fa-times"></i> */}
                              Unregister
                            </button>
                          ) : (
                            <button
                              onClick={() => handleRegisterClick(session)}
                              className="btn btn-primary"
                              disabled={status === 'ended'}
                            >
                              {/* <i className="fa fa-ticket"></i> */}
                              {status === 'ended' ? 'Session Ended' : 'Register Now'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <i className="fa fa-calendar-times-o"></i>
                  <h3>No Sessions Found</h3>
                  <p>No sessions match your current filters. Try adjusting your search criteria.</p>
                  <button
                    className="reset-btn"
                    onClick={() => {
                      setSelectedExpo('all');
                      setSearchTerm('');
                    }}
                  >
                    {/* <i className="fa fa-refresh"></i> */}
                    Reset Filters
                  </button>
                </div>
              )}

              {visibleSessions < filteredSessions.length && (
                <div className="load-more-container">
                  <button
                    onClick={handleLoadMore}
                    className="load-more-btn"
                  >
                    Load More Sessions
                    <i className="fa fa-chevron-down"></i>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-wrapper">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <div className="newsletter-content">
                  <h3>Stay Updated</h3>
                  <p>Subscribe to get notified about new sessions and schedule changes</p>
                </div>
              </div>
              <div className="col-lg-6">
                <form onSubmit={handleSubscribe} className="newsletter-form">
                  <div className="input-group">
                    <input
                      type="email"
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <button type="submit">
                      <i className="fa fa-paper-plane"></i>
                      Subscribe
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="contact-info">
                <div className="section-title">
                  <h2>Event Location</h2>
                  <p>Get directions to our conference center</p>
                </div>
                <div className="contact-details">
                  <div className="contact-item">
                    <i className="fa fa-map-marker"></i>
                    <div>
                      <h4>Address</h4>
                      <p>01 Pascale Springs Apt. 339, NY City, United State</p>
                    </div>
                  </div>
                  <div className="contact-item">
                    <i className="fa fa-phone"></i>
                    <div>
                      <h4>Phone</h4>
                      <p>(+12)-345-67-8910</p>
                    </div>
                  </div>
                  <div className="contact-item">
                    <i className="fa fa-envelope"></i>
                    <div>
                      <h4>Email</h4>
                      <p>info.conference@gmail.com</p>
                    </div>
                  </div>
                  <div className="contact-item">
                    <i className="fa fa-globe"></i>
                    <div>
                      <h4>Website</h4>
                      <p>https://conference.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="map-container">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d52901.38789495531!2d-118.19465514866786!3d34.03523211493029!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2cf71ad83ff9f%3A0x518b28657f4543b7!2sEast%20Los%20Angeles%2C%20CA%2C%20USA!5e0!3m2!1sen!2sbd!4v1579763856144!5m2!1sen!2sbd"
                  title="Google Maps"
                  allowFullScreen
                  loading="lazy"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default SessionSection;