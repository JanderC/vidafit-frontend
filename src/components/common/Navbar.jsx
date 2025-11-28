"use client"

const Navbar = ({ onToggleSidebar }) => {
  return (
    <nav
      className="d-flex align-items-center justify-content-between px-4 py-3"
      style={{
        background: "var(--vf-dark-secondary)",
        borderBottom: "1px solid var(--vf-gray-800)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <button className="btn btn-link text-white p-0 d-md-none" onClick={onToggleSidebar}>
        <i className="bi bi-list fs-4"></i>
      </button>

      <div className="d-none d-md-block">
        <h5 className="mb-0 text-white">Sistema de Gestión</h5>
      </div>

      <div className="d-flex align-items-center gap-3">
        <span className="text-secondary small d-none d-sm-inline">
          {new Date().toLocaleDateString("es-ES", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>
      </div>
    </nav>
  )
}

export default Navbar
