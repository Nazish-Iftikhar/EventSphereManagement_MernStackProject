
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./assets/Feedback.css"; // 👈 import the theme CSS

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function Feedback() {
  const { expoId } = useParams();
  const navigate = useNavigate();

  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Check login + role from both localStorage and sessionStorage
  useEffect(() => {
    // Check both localStorage and sessionStorage for user
    const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    
    console.log("Feedback page - User from storage:", userStr);
    console.log("Feedback page - Token:", token ? "Present" : "Missing");
    
    if (!userStr || !token) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(userStr);
      console.log("Feedback page - Parsed user:", user);

      if (user.role !== "attendee") {
        alert("Only attendees can give feedback");
        navigate("/");
      }
    } catch (error) {
      console.error("Error parsing user:", error);
      alert("Session error. Please login again.");
      navigate("/login");
    }
  }, [navigate]);

  // ✅ Submit feedback
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Get user from both storages again
    const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    
    if (!userStr || !token) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    const user = JSON.parse(userStr);

    try {
      setLoading(true);

      await axios.post(
        `${API_BASE}/feedback/add`,
        {
          user: user._id || user.id,
          expo: expoId,
          rating,
          message,
        },
        {
          headers: { 
            Authorization: `Bearer ${token}` 
          }
        }
      );

      alert("Feedback submitted successfully ✅");
      setRating(0);
      setMessage("");
      navigate("/");

    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Error submitting feedback ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-wrapper">
      <div className="feedback-card">
        <h2 className="feedback-title">Give Feedback</h2>
        <p className="feedback-subtitle"></p>

        <form onSubmit={handleSubmit}>
          {/* ⭐ Rating */}
          <div className="form-group">
            <label>Rating (1–5)</label>
            <input
              type="number"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              required
              className="form-control"
            />
          </div>

          {/* 💬 Message */}
          <div className="form-group">
            <label>Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="form-control"
            />
          </div>

          {/* 🚀 Submit */}
          <button
            type="submit"
            disabled={loading}
            className="submit-btn"
          >
            {loading ? "Submitting..." : "Submit Feedback"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Feedback;



















// import React, { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./assets/Feedback.css"; // 👈 import the theme CSS

// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// function Feedback() {
//   const { expoId } = useParams();
//   const navigate = useNavigate();

//   const [rating, setRating] = useState(0);
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [user, setUser] = useState(null);

//   // ✅ Check login + role from both localStorage and sessionStorage
//   useEffect(() => {
//     // Check both localStorage and sessionStorage for user
//     const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
//     const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    
//     console.log("Feedback page - Checking authentication");
//     console.log("User from storage:", userStr);
//     console.log("Token:", token ? "Present" : "Missing");
    
//     if (!userStr || !token) {
//       alert("Please login first to provide feedback");
//       navigate("/login");
//       return;
//     }

//     try {
//       const userData = JSON.parse(userStr);
//       console.log("Parsed user data:", userData);
      
//       // Normalize user object to have _id
//       if (!userData._id && userData.id) {
//         userData._id = userData.id;
//       }
      
//       // Check if user has the right role (optional - remove if you want exhibitors to give feedback too)
//       // if (userData.role !== "attendee" && userData.role !== "exhibitor") {
//       //   alert("Only attendees and exhibitors can give feedback");
//       //   navigate("/");
//       //   return;
//       // }
      
//       setUser(userData);
//     } catch (error) {
//       console.error("Error parsing user data:", error);
//       alert("Session error. Please login again.");
//       navigate("/login");
//     }
//   }, [navigate]);

//   // ✅ Submit feedback
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!user) {
//       alert("Please login first");
//       navigate("/login");
//       return;
//     }

//     // Validate rating
//     if (rating < 1 || rating > 5) {
//       alert("Please provide a rating between 1 and 5");
//       return;
//     }

//     try {
//       setLoading(true);
      
//       const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      
//       console.log("Submitting feedback:", {
//         user: user._id,
//         expo: expoId,
//         rating,
//         message
//       });

//       await axios.post(
//         `${API_BASE}/feedback/add`, 
//         {
//           user: user._id,
//           expo: expoId,
//           rating: Number(rating),
//           message,
//         },
//         {
//           headers: { 
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${token}` 
//           }
//         }
//       );

//       alert("Feedback submitted successfully ✅");
//       setRating(0);
//       setMessage("");
//       navigate("/expos"); // Navigate back to expos page

//     } catch (error) {
//       console.error("Error submitting feedback:", error);
//       alert(error.response?.data?.message || "Error submitting feedback ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Show loading while checking authentication
//   if (!user) {
//     return (
//       <div className="feedback-wrapper">
//         <div className="feedback-card" style={{ textAlign: 'center', padding: '40px' }}>
//           <i className="fa fa-spinner fa-spin" style={{ fontSize: '40px', color: '#f9488b' }}></i>
//           <p style={{ marginTop: '20px', color: '#64748b' }}>Checking authentication...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="feedback-wrapper">
//       <div className="feedback-card">
//         <button 
//           onClick={() => navigate("/expos")} 
//           className="back-btn"
//           style={{
//             background: 'none',
//             border: 'none',
//             color: '#f9488b',
//             cursor: 'pointer',
//             fontSize: '14px',
//             marginBottom: '20px',
//             display: 'flex',
//             alignItems: 'center',
//             gap: '5px'
//           }}
//         >
//           <i className="fa fa-arrow-left"></i> Back to Expos
//         </button>

//         <h2 className="feedback-title">Share Your Feedback</h2>
//         <p className="feedback-subtitle">
//           Help us improve future events by sharing your experience
//         </p>

//         <form onSubmit={handleSubmit}>
//           {/* ⭐ Rating - Better star rating UI */}
//           <div className="form-group">
//             <label>Rating <span style={{ color: '#f9488b' }}>*</span></label>
//             <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
//               {[1, 2, 3, 4, 5].map((star) => (
//                 <button
//                   key={star}
//                   type="button"
//                   onClick={() => setRating(star)}
//                   style={{
//                     background: 'none',
//                     border: 'none',
//                     fontSize: '24px',
//                     cursor: 'pointer',
//                     color: star <= rating ? '#f9488b' : '#cbd5e1',
//                     transition: 'color 0.2s'
//                   }}
//                 >
//                   <i className="fa fa-star"></i>
//                 </button>
//               ))}
//             </div>
//             <input
//               type="hidden"
//               value={rating}
//               required
//             />
//           </div>

//           {/* 💬 Message */}
//           <div className="form-group">
//             <label>Your Feedback <span style={{ color: '#f9488b' }}>*</span></label>
//             <textarea
//               value={message}
//               onChange={(e) => setMessage(e.target.value)}
//               required
//               className="form-control"
//               placeholder="Tell us about your experience at this expo..."
//               rows="5"
//               style={{
//                 width: '100%',
//                 padding: '12px',
//                 borderRadius: '8px',
//                 border: '1px solid #e2e8f0',
//                 fontFamily: 'inherit',
//                 resize: 'vertical'
//               }}
//             />
//           </div>

//           {/* 🚀 Submit */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="submit-btn"
//             style={{
//               width: '100%',
//               padding: '14px',
//               background: 'linear-gradient(135deg, #f9488b, #ee8425)',
//               color: 'white',
//               border: 'none',
//               borderRadius: '8px',
//               fontSize: '16px',
//               fontWeight: '600',
//               cursor: loading ? 'not-allowed' : 'pointer',
//               opacity: loading ? 0.7 : 1,
//               transition: 'all 0.3s',
//               marginTop: '20px'
//             }}
//           >
//             {loading ? (
//               <>
//                 <i className="fa fa-spinner fa-spin"></i> Submitting...
//               </>
//             ) : (
//               <>
//                 <i className="fa fa-paper-plane"></i> Submit Feedback
//               </>
//             )}
//           </button>
//         </form>

//         {/* User info (optional) */}
//         <div style={{ marginTop: '20px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>
//           Logged in as: {user?.name || user?.email}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Feedback;