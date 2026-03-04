import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useEffect } from "react";


import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Dashboard } from "./pages/Dashboard";
import { CreatePoster } from "./pages/CreatePoster";
import { EditPoster } from "./pages/EditPoster";
import { AdminUsers } from "./pages/admin/Users"; 
import { AdminTemplates } from "./pages/admin/Templates";
import { AdminStats } from "./pages/admin/Stats";
import { AIRequests } from "./pages/admin/AIRequests";
import { Profile } from "./pages/Profile";

import { ProtectedRoute, AdminRoute } from "./routes/RouteGuards";
import { SidebarLayout } from "./components/layout/SidebarLayout";
import { useAuthStore } from "./store/authStore";

function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <SidebarLayout>
              <Dashboard />
            </SidebarLayout>
          </ProtectedRoute>
        } />
        <Route path="/create" element={
          <ProtectedRoute>
            <SidebarLayout>
              <CreatePoster />
            </SidebarLayout>
          </ProtectedRoute>
        } />
        <Route path="/edit/:id" element={
          <ProtectedRoute>
            <SidebarLayout>
              <EditPoster />
            </SidebarLayout>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <SidebarLayout>
              <Profile />
            </SidebarLayout>
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/users" element={
          <AdminRoute>
            <SidebarLayout>
              <AdminUsers />
            </SidebarLayout>
          </AdminRoute>
        } />
        <Route path="/admin/templates" element={
          <AdminRoute>
            <SidebarLayout>
              <AdminTemplates />
            </SidebarLayout>
          </AdminRoute>
        } />
        <Route path="/admin/stats" element={
          <AdminRoute>
            <SidebarLayout>
              <AdminStats />
            </SidebarLayout>
          </AdminRoute>
        } />
        <Route path="/admin/ai-requests" element={
          <AdminRoute>
            <SidebarLayout>
              <AIRequests />
            </SidebarLayout>
          </AdminRoute>
        } />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer position="bottom-right" />
    </Router>
  );
}

export default App;
