// import { BrowserRouter, Routes, Route } from 'react-router-dom';
// import Navbar from './Navbar';
// import Footer from './Footer';
// import Home from './Home';
// import About from './About';
// import Speakers from './Speakers';
// import Schedule from './Schedule';
// import Blog from './Blog';
// import Contact from './Contact';
// import Preloader from './Preloader';
// import CounterSection from './CounterSection';
// import SpeakerSection from './SpeakerSection';
// import BlogDetails from './BlogDetails';
// import HomePage from './HomePage';
// import PartnerLogo from './PartnerLogo';
// import SignUp from './SignUp';
// import Exhibitordashboard from './Exhibitordashboard';
// import Login from './Login';
// import './App.css';

// function App() {
//   return (
//     <BrowserRouter>
//       <Preloader />
//       <Navbar />
//       <Routes>
//         <Route path="/" element={<HomePage />} />
//         <Route path="/home" element={<Home />} />
//         <Route path="/about" element={<About />} />
//         <Route path="/speakers" element={<Speakers />} />
//         <Route path="/schedule" element={<Schedule />} />
//         <Route path="/counter" element={<CounterSection />} />
//         <Route path="/blog" element={<Blog />} />
//         <Route path="/partner-logo" element={<PartnerLogo />} />
//         <Route path="/contact" element={<Contact />} />
//         <Route path="/signup" element={<SignUp />} />
//         {/* catch any subpath under /exhibitor (e.g. /exhibitor/dashboard) */}
//         <Route path="/blog-details" element={<BlogDetails />} />
//         <Route path="/speaker-section" element={<SpeakerSection />} />
//         <Route path="/login" element={<Login />} />
//       </Routes>
//       <Footer />
//     </BrowserRouter>
//   );
// }

// export default App;

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Home from './Home';
import About from './About';
import Speakers from './Speakers';
import Schedule from './Schedule';
import Blog from './Blog';
import Contact from './Contact';
import Contacts from './contacts'; // Import Contacts component
import Preloader from './Preloader';
import CounterSection from './CounterSection';
import SpeakerSection from './SpeakerSection';
import BlogDetails from './BlogDetails';
import HomePage from './HomePage';
import PartnerLogo from './PartnerLogo';
import SignUp from './SignUp';
import Exhibitordashboard from './Exhibitordashboard';
import ExhibitorProfile from './Exhibitorprofile';
import MyApplications from './Myapplications';
import MyBooth from './MyBooth'; // Import MyBooth component
import ForgotPassword from './Forgotpassword';
import ResetPassword from './Resetpassword';   
import Expo from "./Expo";
import Feedback from './Feedback'; 
import AttendeeProfile from './Attendeeprofile';
import Login from './Login';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const user = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || 'null');
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard based on role
    if (user.role === 'exhibitor') {
      return <Navigate to="/exhibitor/dashboard" replace />;
    } else if (user.role === 'attendee') {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate preloader
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return <Preloader />;
  }

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/speakers" element={<Speakers />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/exhibitor/*" element={<Exhibitordashboard />} />
        <Route path="/counter" element={<CounterSection />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/partner-logo" element={<PartnerLogo />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/blog-details" element={<BlogDetails />} />
        <Route path="/speaker-section" element={<SpeakerSection />} />
        <Route path="/expos" element={<Expo />} />
        <Route path="/feedback/:expoId" element={<Feedback />} />
        <Route path="/attendee/profile" element={
          <ProtectedRoute allowedRoles={['attendee']}>
            <AttendeeProfile />
          </ProtectedRoute>
        } />
        {/* Auth Routes */}
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />

         <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected Routes - Exhibitor Routes */}
        <Route 
          path="/exhibitor/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['exhibitor']}>
              <Exhibitordashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/exhibitor/profile" 
          element={
            <ProtectedRoute allowedRoles={['exhibitor']}>
              <ExhibitorProfile />
            </ProtectedRoute>
          } 
        />

        {/* My Booth Route - Only for exhibitors */}
        <Route 
          path="/my-booth" 
          element={
            <ProtectedRoute allowedRoles={['exhibitor']}>
              <MyBooth />
            </ProtectedRoute>
          } 
        />
        
        {/* My Booth Route - Only for exhibitors */}
        <Route 
          path="/my-contacts" 
          element={
            <ProtectedRoute allowedRoles={['exhibitor']}>
              <Contacts />
            </ProtectedRoute>
          } 
        />

        {/* My Applications Route - Accessible by both exhibitors and attendees */}
        <Route 
          path="/my-applications" 
          element={
            <ProtectedRoute allowedRoles={['exhibitor', 'attendee']}>
              <MyApplications />
            </ProtectedRoute>
          } 
        />
        
        {/* Also keep the old path for backward compatibility */}
        <Route 
          path="/exhibitor" 
          element={<Navigate to="/exhibitor/dashboard" replace />} 
        />

        {/* Attendee Dashboard (if you have one) */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['attendee']}>
              <div>Attendee Dashboard Coming Soon</div>
            </ProtectedRoute>
          } 
        />

        {/* 404 Route */}
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;