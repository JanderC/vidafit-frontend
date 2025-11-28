"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Layout from "../components/common/Layout"
import Modal from "../components/common/Modal"
import LoadingSpinner from "../components/common/LoadingSpinner"
import Alert from "../components/common/Alert"
import { clientsAPI } from "../services/api"

const ClientList = () => {
  const [clients, setClients] = useState([])
  const [filteredClients, setFilteredClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState("")
  const [filterActive, setFilterActive] = useState("all")
  const [deleteModal, setDeleteModal] = useState({ show: false, client: null })
  const [deleting, setDeleting] = useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    fetchClients()
  }, [])

  useEffect(() => {
    filterClients()
  }, [clients, search, filterActive])

  const fetchClients = async () => {
    try {
      setLoading(true)
      const response = await clientsAPI.getAll()
      setClients(response.data?.data || [])
    } catch (err) {
      setError("Error al cargar los clientes")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filterClients = () => {
    let filtered = [...clients]

    // Filtro por estado
    if (filterActive !== "all") {
      filtered = filtered.filter((c) => (filterActive === "active" ? c.activo : !c.activo))
    }

    // Búsqueda
    if (search.trim()) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(
        (c) =>
          c.nombre.toLowerCase().includes(searchLower) ||
          c.apellido.toLowerCase().includes(searchLower) ||
          c.cedula.includes(search) ||
          c.telefono?.includes(search) ||
          c.email?.toLowerCase().includes(searchLower),
      )
    }

    setFilteredClients(filtered)
  }

  const handleDelete = async () => {
    if (!deleteModal.client) return

    try {
      setDeleting(true)
      await clientsAPI.delete(deleteModal.client.id)
      setClients(clients.filter((c) => c.id !== deleteModal.client.id))
      setDeleteModal({ show: false, client: null })
    } catch (err) {
      setError("Error al eliminar el cliente")
      console.error(err)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Cargando clientes..." />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="text-white mb-1">Clientes</h2>
          <p className="text-secondary mb-0">Gestión de clientes del gimnasio</p>
        </div>
        <button className="btn btn-vf-primary" onClick={() => navigate("/clients/new")}>
          <i className="bi bi-plus-lg me-2"></i>
          Nuevo Cliente
        </button>
      </div>

      {error && (
        <Alert type="danger" className="mb-4" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Filtros */}
      <div className="vf-card p-3 mb-4">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="input-group">
              <span
                className="input-group-text"
                style={{
                  background: "var(--vf-dark-secondary)",
                  border: "1px solid var(--vf-gray-700)",
                  color: "var(--vf-gray-400)",
                }}
              >
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control vf-input"
                placeholder="Buscar por nombre, cédula, teléfono..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="btn-group w-100" role="group">
              <button
                className={`btn ${filterActive === "all" ? "btn-vf-primary" : "btn-vf-dark"}`}
                onClick={() => setFilterActive("all")}
              >
                Todos ({clients.length})
              </button>
              <button
                className={`btn ${filterActive === "active" ? "btn-vf-primary" : "btn-vf-dark"}`}
                onClick={() => setFilterActive("active")}
              >
                Activos ({clients.filter((c) => c.activo).length})
              </button>
              <button
                className={`btn ${filterActive === "inactive" ? "btn-vf-primary" : "btn-vf-dark"}`}
                onClick={() => setFilterActive("inactive")}
              >
                Inactivos ({clients.filter((c) => !c.activo).length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de clientes */}
      <div className="vf-card">
        <div className="table-responsive">
          <table className="vf-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Cédula</th>
                <th>Contacto</th>
                <th>Huella</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5">
                    <i className="bi bi-people fs-1 text-secondary d-block mb-3"></i>
                    <p className="text-secondary mb-0">
                      {search ? "No se encontraron clientes" : "No hay clientes registrados"}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden"
                          style={{
                            width: "45px",
                            height: "45px",
                            background: "var(--vf-gray-800)",
                            flexShrink: 0,
                          }}
                        >
                          {client.foto_base64 ? (
                            <img
                              src={client.foto_base64 || "/placeholder.svg"}
                              alt={client.nombre}
                              className="w-100 h-100 object-fit-cover"
                            />
                          ) : (
                            <i className="bi bi-person text-white fs-5"></i>
                          )}
                        </div>
                        <div>
                          <p className="mb-0 text-white fw-medium">
                            {client.nombre} {client.apellido}
                          </p>
                          {client.membresia_activa && (
                            <small className="vf-badge vf-badge-success">Con membresía</small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-white">{client.cedula}</td>
                    <td>
                      <div>
                        {client.telefono && (
                          <small className="d-block text-secondary">
                            <i className="bi bi-telephone me-1"></i>
                            {client.telefono}
                          </small>
                        )}
                        {client.email && (
                          <small className="d-block text-secondary">
                            <i className="bi bi-envelope me-1"></i>
                            {client.email}
                          </small>
                        )}
                      </div>
                    </td>
                    <td>
                      {client.huella_template ? (
                        <span className="vf-badge vf-badge-success">
                          <i className="bi bi-fingerprint me-1"></i>
                          Registrada
                        </span>
                      ) : (
                        <span className="vf-badge vf-badge-warning">Sin huella</span>
                      )}
                    </td>
                    <td>
                      <span className={`vf-badge ${client.activo ? "vf-badge-success" : "vf-badge-danger"}`}>
                        {client.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-vf-dark"
                          onClick={() => navigate(`/clients/${client.id}/edit`)}
                          title="Editar"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-vf-dark"
                          onClick={() => setDeleteModal({ show: true, client })}
                          title="Eliminar"
                        >
                          <i className="bi bi-trash text-danger"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      <Modal
        show={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, client: null })}
        title="Eliminar Cliente"
        footer={
          <>
            <button className="btn btn-vf-dark" onClick={() => setDeleteModal({ show: false, client: null })}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Eliminando..." : "Eliminar"}
            </button>
          </>
        }
      >
        <p className="text-secondary mb-0">
          ¿Estás seguro de que deseas eliminar a{" "}
          <strong className="text-white">
            {deleteModal.client?.nombre} {deleteModal.client?.apellido}
          </strong>
          ? Esta acción no se puede deshacer.
        </p>
      </Modal>
    </Layout>
  )
}

export default ClientList
