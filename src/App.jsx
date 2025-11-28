"use client";

import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ClientList from "./pages/ClientList";
import ClientForm from "./pages/ClientForm";
import PlanList from "./pages/PlanList";
import ProductList from "./pages/ProductList";
import CheckinKiosk from "./pages/CheckinKiosk";
import MembershipManager from "./pages/MembershipManager";
import ProductAssignments from "./pages/ProductAssignments";

// Componente para rutas protegidas
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 vf-bg-dark">
        <div className="text-center">
          <div
            className="spinner-border text-success"
            style={{ width: "3rem", height: "3rem" }}
            role="status"
          >
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-3 text-light">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Componente para ruta pública (login)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 vf-bg-dark">
        <div className="text-center">
          <div
            className="spinner-border text-success"
            style={{ width: "3rem", height: "3rem" }}
            role="status"
          >
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-3 text-light">Cargando...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export function AppRoutes() {
  return (
    <Routes>
      {/* Ruta pública - Login */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* Ruta pública - Kiosk de Check-in (sin autenticación) */}
      <Route path="/kiosk" element={<CheckinKiosk />} />

      {/* Rutas protegidas */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clients"
        element={
          <ProtectedRoute>
            <ClientList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clients/new"
        element={
          <ProtectedRoute>
            <ClientForm />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clients/:id/edit"
        element={
          <ProtectedRoute>
            <ClientForm />
          </ProtectedRoute>
        }
      />

      <Route
        path="/plans"
        element={
          <ProtectedRoute>
            <PlanList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/products"
        element={
          <ProtectedRoute>
            <ProductList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/memberships"
        element={
          <ProtectedRoute>
            <MembershipManager />
          </ProtectedRoute>
        }
      />

      <Route
        path="/product-assignments"
        element={
          <ProtectedRoute>
            <ProductAssignments />
          </ProtectedRoute>
        }
      />

      {/* Redirigir raíz al dashboard o login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 404 - Página no encontrada */}
      <Route
        path="*"
        element={
          <div className="d-flex flex-column justify-content-center align-items-center min-vh-100 vf-bg-dark">
            <h1 className="display-1 text-success mb-3">404</h1>
            <p className="lead text-light mb-4">Página no encontrada</p>
            <a href="/dashboard" className="btn btn-success">
              <i className="bi bi-house me-2"></i>
              Volver al inicio
            </a>
          </div>
        }
      />
    </Routes>
  );
}

export default function App() {
  return <AppRoutes />;
}
