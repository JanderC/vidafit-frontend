"use client"

import { NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const menuItems = [
    { path: "/dashboard", icon: "bi-speedometer2", label: "Dashboard" },
    { path: "/clients", icon: "bi-people", label: "Clientes" },
    { path: "/memberships", icon: "bi-card-checklist", label: "Membresías" },
    { path: "/plans", icon: "bi-calendar-check", label: "Planes" },
    { path: "/products", icon: "bi-box-seam", label: "Productos" },
    { path: "/product-assignments", icon: "bi-cart-check", label: "Productos Fiados" },
  ]

  return (
    <>
      {/* Overlay para móvil (solo cuando está abierto) */}
      {isOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-md-none"
          style={{ 
            background: "rgba(0, 0, 0, 0.5)",
            zIndex: 999 
          }}
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className="vf-sidebar d-flex flex-column"
        style={{
          width: "280px",
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 1000,
          background: "var(--vf-dark-secondary)",
          borderRight: "1px solid var(--vf-gray-800)",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease",
          overflowY: "auto",
        }}
      >
        {/* Logo */}
        <div className="p-4" style={{ borderBottom: "1px solid var(--vf-gray-800)" }}>
          <div className="d-flex align-items-center justify-content-between">
            <img
              src="/logo.png"
              alt="VIDA FIT"
              style={{ maxHeight: "50px" }}
              onError={(e) => {
                e.target.style.display = "none"
                e.target.nextSibling.style.display = "flex"
              }}
            />
            <div className="d-none align-items-center gap-2">
              <span className="fw-bold text-white fs-5">VIDA</span>
              <span className="fw-bold fs-5" style={{ color: "var(--vf-primary)" }}>
                FIT
              </span>
            </div>
            {/* Botón cerrar solo visible en móvil */}
            <button 
              className="btn btn-link text-white d-md-none p-0" 
              onClick={onClose}
              style={{ fontSize: "1.5rem" }}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        {/* Usuario info */}
        <div className="p-3" style={{ borderBottom: "1px solid var(--vf-gray-800)" }}>
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: "40px",
                height: "40px",
                background: "var(--vf-primary)",
                color: "var(--vf-dark)",
              }}
            >
              <i className="bi bi-person-fill"></i>
            </div>
            <div className="flex-grow-1 overflow-hidden">
              <p className="mb-0 fw-semibold text-white text-truncate">
                {user?.nombre || "Usuario"}
              </p>
              <small className="text-secondary">
                {user?.rol === "admin" ? "Administrador" : "Staff"}
              </small>
            </div>
          </div>
        </div>

        {/* Navegación */}
        <nav className="flex-grow-1 py-3">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `vf-sidebar-item ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Separador */}
          <hr style={{ 
            borderColor: "var(--vf-gray-800)",
            margin: "1rem 1.25rem" 
          }} />

          {/* Link al Kiosk */}
          <a 
            href="/kiosk" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="vf-sidebar-item"
          >
            <i className="bi bi-fingerprint fs-5"></i>
            <span>Kiosk Check-in</span>
            <i className="bi bi-box-arrow-up-right ms-auto small"></i>
          </a>
        </nav>

        {/* Cerrar sesión */}
        <div className="p-3" style={{ borderTop: "1px solid var(--vf-gray-800)" }}>
          <button
            className="btn btn-vf-dark w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-left"></i>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* CSS inline para responsive */}
      <style>{`
        /* En desktop, sidebar siempre visible */
        @media (min-width: 768px) {
          aside.vf-sidebar {
            transform: translateX(0) !important;
          }
        }
      `}</style>
    </>
  )
}

export default Sidebar