
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import "./assets/contactSection.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function ContactSection() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    userType: ''
  });

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  // Check if user is logged in on component mount
  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setIsLoggedIn(true);
        
        // Pre-fill form with user data
        setFormData(prev => ({
          ...prev,
          name: parsedUser.name || '',
          email: parsedUser.email || '',
          phone: parsedUser.phone || '',
          userType: parsedUser.role || 'attendee'
        }));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (notification.show) {
      setNotification({ show: false, type: '', message: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const headers = {
        'Content-Type': 'application/json'
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const contactData = {
        ...formData,
        ...(user && {
          userId: user._id,
          userRole: user.role
        }),
        submittedAt: new Date().toISOString()
      };

      const response = await axios.post(`${API_BASE}/contact2/submit`, contactData, { headers });
      
      setNotification({
        show: true,
        type: 'success',
        message: response.data.message || 'Thank you for your message! Admin will get back to you soon.'
      });

      setFormData(prev => ({
        ...prev,
        message: ''
      }));
      
    } catch (error) {
      console.error('Error submitting contact form:', error);
      
      let errorMessage = 'Something went wrong. Please try again.';
      
      if (error.response) {
        if (error.response.status === 401) {
          errorMessage = 'Your session has expired. Please login again.';
          setTimeout(() => navigate('/login'), 3000);
        } else {
          errorMessage = error.response.data?.message || errorMessage;
        }
      } else if (error.request) {
        errorMessage = 'Cannot connect to server. Please check your connection.';
      }
      
      setNotification({
        show: true,
        type: 'error',
        message: errorMessage
      });
    } finally {
      setLoading(false);
      
      setTimeout(() => {
        setNotification({ show: false, type: '', message: '' });
      }, 5000);
    }
  };

  // Location Section Component
  const LocationSection = () => (
    <section className="contact-content-section">
      <div className="container-fluid">
        <div className="row">
          <div className="col-lg-6">
            <div 
              className="cc-text" 
              style={{
                backgroundImage: `url('/img/contact-content-bg.jpg')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                minHeight: '580px',
                position: 'relative'
              }}
            >
              <div className="row">
                <div className="col-lg-8 offset-lg-4">
                  <div className="section-title">
                    <h2>Location</h2>
                    <p>Get directions to our event center</p>
                  </div>
                  <div className="cs-text">
                    <div className="ct-address">
                      <span>Address:</span>
                      <p>01 Pascale Springs Apt. 339, NY City <br />United State</p>
                    </div>
                    <ul>
                      <li>
                        <span>Phone:</span>
                        (+12)-345-67-8910
                      </li>
                      <li>
                        <span>Email:</span>
                        info.colorlib@gmail.com
                      </li>
                    </ul>
                    <div className="ct-links">
                      <span>Website:</span>
                      <p>https://conference.colorlib.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="cc-map">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d105718.20476932525!2d-118.28504975143346!3d34.10298127166687!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2c6badc8521ad%3A0x7ad323479ca23922!2sNortheast%20Los%20Angeles%2C%20Los%20Angeles%2C%20CA%2C%20USA!5e0!3m2!1sen!2sbd!4v1579884986183!5m2!1sen!2sbd"
                height="580"
                style={{ border: 0, width: '100%' }}
                allowFullScreen=""
                title="Event Location Map"
              ></iframe>
              <div className="map-hover">
                <i className="fa fa-map-marker"></i>
                <div className="map-hover-inner">
                  <h5>01 Pascale SP Apt. 339</h5>
                  <p>NewYork City, US</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  // If not logged in, show login prompt
  if (!isLoggedIn) {
    return (
      <>
        {/* Contact Form Section with Login Prompt - FIRST */}
        <section className="contact-from-section spad">
          <div className="container">
            <div className="row">
              <div className="col-lg-12">
                <div className="section-title">
                  <h2>Contact Admin</h2>
                  <p>Please login to contact the admin</p>
                </div>
              </div>
            </div>
            
            <div className="row">
              <div className="col-lg-12">
                <div className="login-prompt">
                  <div className="prompt-icon">
                    <i className="fa fa-lock" style={{ fontSize: '48px', color: '#007bff' }}></i>
                  </div>
                  <h3>You need to be logged in to contact admin</h3>
                  <p>Please sign in to your account or create a new one to send messages</p>
                  <div className="prompt-buttons">
                    <button 
                      onClick={() => navigate('/login')} 
                      className="site-btn primary"
                      style={{ marginRight: '10px' }}
                    >
                      Sign In
                    </button>
                    <button 
                      onClick={() => navigate('/signup')} 
                      className="site-btn secondary"
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Location Section - BELOW the contact form */}
        <LocationSection />
      </>
    );
  }

  return (
    <>
      {/* Contact Form Section - FIRST */}
      <section className="contact-from-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Contact Admin</h2>
                <p>Send a message to the event administrators</p>
              </div>
            </div>
          </div>
          
          {/* User Info Bar */}
          <div className="row">
            <div className="col-lg-12">
              <div className="user-info-bar" style={{
                backgroundColor: '#e3f2fd',
                padding: '15px',
                borderRadius: '5px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <i className="fa fa-user-circle" style={{ marginRight: '10px', color: '#007bff' }}></i>
                  <strong>Logged in as:</strong> {user?.name} ({user?.role})
                </div>
                <div>
                  <span className="badge" style={{
                    backgroundColor: user?.role === 'exhibitor' ? '#28a745' : '#17a2b8',
                    color: 'white',
                    padding: '5px 10px',
                    borderRadius: '3px',
                    fontSize: '12px'
                  }}>
                    {user?.role === 'exhibitor' ? 'Exhibitor' : 'Attendee'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Notification Message */}
          {notification.show && (
            <div className="row">
              <div className="col-lg-12">
                <div 
                  className={`alert alert-${notification.type === 'success' ? 'success' : 'danger'}`}
                  style={{ 
                    padding: '15px', 
                    marginBottom: '20px', 
                    borderRadius: '4px',
                    backgroundColor: notification.type === 'success' ? '#d4edda' : '#f8d7da',
                    color: notification.type === 'success' ? '#155724' : '#721c24',
                    border: notification.type === 'success' ? '1px solid #c3e6cb' : '1px solid #f5c6cb'
                  }}
                >
                  <i className={`fa ${notification.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`} style={{ marginRight: '10px' }}></i>
                  {notification.message}
                </div>
              </div>
            </div>
          )}

          <div className="row">
            <div className="col-lg-12">
              <form onSubmit={handleSubmit} className="comment-form contact-form">
                <div className="row">
                  <div className="col-lg-4">
                    <input 
                      type="text" 
                      name="name"
                      placeholder="Name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      disabled={loading || isLoggedIn}
                      style={{ 
                        width: '100%', 
                        padding: '10px', 
                        marginBottom: '15px',
                        backgroundColor: isLoggedIn ? '#f5f5f5' : 'white',
                        cursor: isLoggedIn ? 'not-allowed' : 'text'
                      }}
                    />
                  </div>
                  <div className="col-lg-4">
                    <input 
                      type="email" 
                      name="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={loading || isLoggedIn}
                      style={{ 
                        width: '100%', 
                        padding: '10px', 
                        marginBottom: '15px',
                        backgroundColor: isLoggedIn ? '#f5f5f5' : 'white',
                        cursor: isLoggedIn ? 'not-allowed' : 'text'
                      }}
                    />
                  </div>
                  <div className="col-lg-4">
                    <input 
                      type="tel" 
                      name="phone"
                      placeholder="Phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      style={{ width: '100%', padding: '10px', marginBottom: '15px' }}
                    />
                  </div>
                  <div className="col-lg-12 text-center">
                    <textarea 
                      name="message"
                      placeholder="Messages"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows="6"
                      disabled={loading}
                      style={{ width: '100%', padding: '10px', marginBottom: '15px' }}
                    ></textarea>
                    
                    {/* Message type hints based on user role */}
                    {user?.role === 'exhibitor' && (
                      <div className="message-hint" style={{
                        fontSize: '13px',
                        color: '#28a745',
                        marginBottom: '15px',
                        textAlign: 'left'
                      }}>
                        <i className="fa fa-info-circle"></i> As an exhibitor, you can ask about booth setup, schedules, or exhibition related queries.
                      </div>
                    )}
                    
                    {user?.role === 'attendee' && (
                      <div className="message-hint" style={{
                        fontSize: '13px',
                        color: '#17a2b8',
                        marginBottom: '15px',
                        textAlign: 'left'
                      }}>
                        <i className="fa fa-info-circle"></i> As an attendee, you can ask about tickets, speakers, workshops, or general event information.
                      </div>
                    )}
                    
                    <button 
                      type="submit" 
                      className="site-btn"
                      disabled={loading}
                      style={{ 
                        opacity: loading ? 0.7 : 1, 
                        cursor: loading ? 'not-allowed' : 'pointer',
                        padding: '12px 30px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '16px'
                      }}
                    >
                      {loading ? (
                        <><i className="fa fa-spinner fa-spin"></i> Sending...</>
                      ) : (
                        <><i className="fa fa-paper-plane"></i> Send Message to Admin</>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
      
      {/* Location Section - BELOW the contact form */}
      <LocationSection />
    </>
  );
}

export default ContactSection;









// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import "./assets/contactSection.css";

// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// function ContactSection() {
//   const navigate = useNavigate();
//   const [user, setUser] = useState(null);
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
  
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     phone: '',
//     message: '',
//     userType: '' // Will be set automatically from logged-in user
//   });

//   const [loading, setLoading] = useState(false);
//   const [notification, setNotification] = useState({ show: false, type: '', message: '' });

//   // Check if user is logged in on component mount
//   useEffect(() => {
//     const token = localStorage.getItem('token') || sessionStorage.getItem('token');
//     const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
    
//     if (token && userData) {
//       try {
//         const parsedUser = JSON.parse(userData);
//         setUser(parsedUser);
//         setIsLoggedIn(true);
        
//         // Pre-fill form with user data
//         setFormData(prev => ({
//           ...prev,
//           name: parsedUser.name || '',
//           email: parsedUser.email || '',
//           phone: parsedUser.phone || '',
//           userType: parsedUser.role || 'attendee'
//         }));
//       } catch (error) {
//         console.error('Error parsing user data:', error);
//       }
//     }
//   }, []);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
    
//     if (notification.show) {
//       setNotification({ show: false, type: '', message: '' });
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       // Get token from storage
//       const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
//       // Prepare headers
//       const headers = {
//         'Content-Type': 'application/json'
//       };
      
//       // Add authorization header if user is logged in
//       if (token) {
//         headers['Authorization'] = `Bearer ${token}`;
//       }

//       // Prepare data with user info
//       const contactData = {
//         ...formData,
//         // If user is logged in, include their ID and role
//         ...(user && {
//           userId: user._id,
//           userRole: user.role
//         }),
//         // Add timestamp
//         submittedAt: new Date().toISOString()
//       };

//       const response = await axios.post(`${API_BASE}/contact2/submit`, contactData, { headers });
      
//       setNotification({
//         show: true,
//         type: 'success',
//         message: response.data.message || 'Thank you for your message! Admin will get back to you soon.'
//       });

//       // Clear only message field, keep user info
//       setFormData(prev => ({
//         ...prev,
//         message: ''
//       }));
      
//     } catch (error) {
//       console.error('Error submitting contact form:', error);
      
//       let errorMessage = 'Something went wrong. Please try again.';
      
//       if (error.response) {
//         if (error.response.status === 401) {
//           errorMessage = 'Your session has expired. Please login again.';
//           // Optionally redirect to login
//           setTimeout(() => navigate('/login'), 3000);
//         } else {
//           errorMessage = error.response.data?.message || errorMessage;
//         }
//       } else if (error.request) {
//         errorMessage = 'Cannot connect to server. Please check your connection.';
//       }
      
//       setNotification({
//         show: true,
//         type: 'error',
//         message: errorMessage
//       });
//     } finally {
//       setLoading(false);
      
//       setTimeout(() => {
//         setNotification({ show: false, type: '', message: '' });
//       }, 5000);
//     }
//   };

//   // If not logged in, show login prompt
//   if (!isLoggedIn) {
//     return (
//       <section className="contact-from-section spad">
//         <div className="container">
//           <div className="row">
//             <div className="col-lg-12">
//               <div className="section-title">
//                 <h2>Contact Admin</h2>
//                 <p>Please login to contact the admin</p>
//               </div>
//             </div>
//           </div>
          
//           <div className="row">
//             <div className="col-lg-12">
//               <div className="login-prompt">
//                 <div className="prompt-icon">
//                   <i className="fa fa-lock" style={{ fontSize: '48px', color: '#007bff' }}></i>
//                 </div>
//                 <h3>You need to be logged in to contact admin</h3>
//                 <p>Please sign in to your account or create a new one to send messages</p>
//                 <div className="prompt-buttons">
//                   <button 
//                     onClick={() => navigate('/login')} 
//                     className="site-btn primary"
//                     style={{ marginRight: '10px' }}
//                   >
//                     Sign In
//                   </button>
//                   <button 
//                     onClick={() => navigate('/signup')} 
//                     className="site-btn secondary"
//                   >
//                     Create Account
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>
//     );
//   }

//   return (
//     <section className="contact-from-section spad">
//       <div className="container">
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="section-title">
//               <h2>Contact Admin</h2>
//               <p>Send a message to the event administrators</p>
//             </div>
//           </div>
//         </div>
        
//         {/* User Info Bar */}
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="user-info-bar" style={{
//               backgroundColor: '#e3f2fd',
//               padding: '15px',
//               borderRadius: '5px',
//               marginBottom: '20px',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'space-between'
//             }}>
//               <div>
//                 <i className="fa fa-user-circle" style={{ marginRight: '10px', color: '#007bff' }}></i>
//                 <strong>Logged in as:</strong> {user?.name} ({user?.role})
//               </div>
//               <div>
//                 <span className="badge" style={{
//                   backgroundColor: user?.role === 'exhibitor' ? '#28a745' : '#17a2b8',
//                   color: 'white',
//                   padding: '5px 10px',
//                   borderRadius: '3px',
//                   fontSize: '12px'
//                 }}>
//                   {user?.role === 'exhibitor' ? 'Exhibitor' : 'Attendee'}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
        
//         {/* Notification Message */}
//         {notification.show && (
//           <div className="row">
//             <div className="col-lg-12">
//               <div 
//                 className={`alert alert-${notification.type === 'success' ? 'success' : 'danger'}`}
//                 style={{ 
//                   padding: '15px', 
//                   marginBottom: '20px', 
//                   borderRadius: '4px',
//                   backgroundColor: notification.type === 'success' ? '#d4edda' : '#f8d7da',
//                   color: notification.type === 'success' ? '#155724' : '#721c24',
//                   border: notification.type === 'success' ? '1px solid #c3e6cb' : '1px solid #f5c6cb'
//                 }}
//               >
//                 <i className={`fa ${notification.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`} style={{ marginRight: '10px' }}></i>
//                 {notification.message}
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="row">
//           <div className="col-lg-12">
//             <form onSubmit={handleSubmit} className="comment-form contact-form">
//               <div className="row">
//                 <div className="col-lg-4">
//                   <input 
//                     type="text" 
//                     name="name"
//                     placeholder="Your Name *"
//                     value={formData.name}
//                     onChange={handleChange}
//                     required
//                     disabled={loading || isLoggedIn} // Disable if logged in (pre-filled)
//                     style={{ 
//                       width: '100%', 
//                       padding: '10px', 
//                       marginBottom: '15px',
//                       backgroundColor: isLoggedIn ? '#f5f5f5' : 'white',
//                       cursor: isLoggedIn ? 'not-allowed' : 'text'
//                     }}
//                   />
//                 </div>
//                 <div className="col-lg-4">
//                   <input 
//                     type="email" 
//                     name="email"
//                     placeholder="Your Email *"
//                     value={formData.email}
//                     onChange={handleChange}
//                     required
//                     disabled={loading || isLoggedIn} // Disable if logged in (pre-filled)
//                     style={{ 
//                       width: '100%', 
//                       padding: '10px', 
//                       marginBottom: '15px',
//                       backgroundColor: isLoggedIn ? '#f5f5f5' : 'white',
//                       cursor: isLoggedIn ? 'not-allowed' : 'text'
//                     }}
//                   />
//                 </div>
//                 <div className="col-lg-4">
//                   <input 
//                     type="tel" 
//                     name="phone"
//                     placeholder="Phone Number *"
//                     value={formData.phone}
//                     onChange={handleChange}
//                     required
//                     disabled={loading}
//                     style={{ width: '100%', padding: '10px', marginBottom: '15px' }}
//                   />
//                 </div>
//                 <div className="col-lg-12 text-center">
//                   <textarea 
//                     name="message"
//                     placeholder="Your Message *"
//                     value={formData.message}
//                     onChange={handleChange}
//                     required
//                     rows="6"
//                     disabled={loading}
//                     style={{ width: '100%', padding: '10px', marginBottom: '15px' }}
//                   ></textarea>
                  
//                   {/* Message type hints based on user role */}
//                   {user?.role === 'exhibitor' && (
//                     <div className="message-hint" style={{
//                       fontSize: '13px',
//                       color: '#28a745',
//                       marginBottom: '15px',
//                       textAlign: 'left'
//                     }}>
//                       <i className="fa fa-info-circle"></i> As an exhibitor, you can ask about booth setup, schedules, or exhibition related queries.
//                     </div>
//                   )}
                  
//                   {user?.role === 'attendee' && (
//                     <div className="message-hint" style={{
//                       fontSize: '13px',
//                       color: '#17a2b8',
//                       marginBottom: '15px',
//                       textAlign: 'left'
//                     }}>
//                       <i className="fa fa-info-circle"></i> As an attendee, you can ask about tickets, speakers, workshops, or general event information.
//                     </div>
//                   )}
                  
//                   <button 
//                     type="submit" 
//                     className="site-btn"
//                     disabled={loading}
//                     style={{ 
//                       opacity: loading ? 0.7 : 1, 
//                       cursor: loading ? 'not-allowed' : 'pointer',
//                       padding: '12px 30px',
//                       backgroundColor: '#007bff',
//                       color: 'white',
//                       border: 'none',
//                       borderRadius: '4px',
//                       fontSize: '16px'
//                     }}
//                   >
//                     {loading ? (
//                       <><i className="fa fa-spinner fa-spin"></i> Sending...</>
//                     ) : (
//                       <><i className="fa fa-paper-plane"></i> Send Message to Admin</>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </form>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
