import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AdminLogin from "./AdminLogin";
import Dashboard from "./Dashboard";
import ProtectedRoute from "./ProtectedRoute";
import AdminExhibitors from "./Adminexhibitors";
import ShowRegistration from "./ShowRegistration"; // ← ADD THIS IMPORT

import AddExpo from "./AddExpo";
import ShowExpo from "./ShowExpo";
import EditExpo from "./EditExpo";
import AddBooth from "./AddBooth";
import AdminContact from "./AdminContact";
import ShowBooth from "./ShowBooth";
import EditBooth from "./EditBooth";
import AddSession from "./AddSession";
import ShowSession from "./ShowSession";
import EditSession from "./EditSession";
import ShowFeedback from "./ShowFeedback";
import ShowUser from "./ShowUser"; 

function App() {
  return (
    <>
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      
      <Routes>
        {/* Default */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Login */}
        <Route path="/login" element={<AdminLogin />} />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Registrations Management */}
        <Route
          path="/registrations"
          element={
            <ProtectedRoute>
              <Dashboard>
                <ShowRegistration />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        {/* Exhibitors Management */}
        <Route
          path="/exhibitors"
          element={
            <ProtectedRoute>
              <Dashboard>
                <AdminExhibitors />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        {/* Add Expo */}
        <Route
          path="/add-expo"
          element={
            <ProtectedRoute>
              <Dashboard>
                <AddExpo />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        {/* Show Expo */}
        <Route
          path="/expo-list"
          element={
            <ProtectedRoute>
              <Dashboard>
                <ShowExpo />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        {/* Edit Expo */}
        <Route
          path="/edit-expo/:id"
          element={
            <ProtectedRoute>
              <Dashboard>
                <EditExpo />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-booth"
          element={
            <ProtectedRoute>
              <Dashboard>
                <AddBooth />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/booth-list"
          element={
            <ProtectedRoute>
              <Dashboard>
                <ShowBooth />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-booth/:id"
          element={
            <ProtectedRoute>
              <Dashboard>
                <EditBooth />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-session"
          element={
            <ProtectedRoute>
              <Dashboard>
                <AddSession />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/session-list"
          element={
            <ProtectedRoute>
              <Dashboard>
                <ShowSession />
              </Dashboard>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/admin-contact"
          element={
            <ProtectedRoute>
              <Dashboard>
                <AdminContact />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-session/:id"
          element={
            <ProtectedRoute>
              <Dashboard>
                <EditSession />
              </Dashboard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/show-feedback"
          element={
            <ProtectedRoute>
              <Dashboard>
                <ShowFeedback />
              </Dashboard>
            </ProtectedRoute>
          }
        />

<Route
  path="/users"
  element={
    <ProtectedRoute>
      <Dashboard>
        <ShowUser />
      </Dashboard>
    </ProtectedRoute>
  }
/>
      </Routes>
    </>
  );
}

export default App;