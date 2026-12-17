
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";

import StudentDashboard from "./pages/StudentDashboard";
import StudentProfile from "./pages/StudentProfile";
import StudentDrives from "./pages/StudentDrives";
import StudentApplications from "./pages/StudentApplications";
import CompanyList from "./pages/CompanyList";
import AdminApplications from "./pages/AdminApplications";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCompanies from "./pages/AdminCompanies";
import ManageStudents from "./pages/ManageStudents";
import PlacementDrives from "./pages/PlacementDrives";

function ProtectedRoute({ allowedRole, children }) {
  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard"}
        replace
      />
    );
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* STUDENT ROUTES */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/drives"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentDrives />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/companies"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <CompanyList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/applications"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentApplications />
          </ProtectedRoute>
        }
      />

      {/* ADMIN ROUTES */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/companies"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminCompanies />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/drives"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <PlacementDrives />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/students"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <ManageStudents />
          </ProtectedRoute>
        }
      />
      <Route
  path="/admin/applications"
  element={
    <ProtectedRoute allowedRole="ADMIN">
      <AdminApplications />
    </ProtectedRoute>
  }
/>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
