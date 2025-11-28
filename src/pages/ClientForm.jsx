"use client"

import { useState, useEffect, useRef } from "react"
import { useNavigate, useParams } from "react-router-dom"
import Layout from "../components/common/Layout"
import LoadingSpinner from "../components/common/LoadingSpinner"
import Alert from "../components/common/Alert"
import { clientsAPI } from "../services/api"

const ClientForm = () => {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    cedula: "",
    telefono: "",
    email: "",
    fecha_nacimiento: "",
    direccion: "",
    foto_base64: "",
    activo: true,
  })

  useEffect(() => {
    if (isEdit) {
      fetchClient()
    }
  }, [id])

  const fetchClient = async () => {
    try {
      setLoading(true)
      const response = await clientsAPI.getById(id)
      const client = response.data?.data

      if (client) {
        setFormData({
          nombre: client.nombre || "",
          apellido: client.apellido || "",
          cedula: client.cedula || "",
          telefono: client.telefono || "",
          email: client.email || "",
          fecha_nacimiento: client.fecha_nacimiento?.split("T")[0] || "",
          direccion: client.direccion || "",
          foto_base64: client.foto_base64 || "",
          activo: client.activo !== false,
        })
      }
    } catch (err) {
      setError("Error al cargar el cliente")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("La imagen no debe superar los 5MB")
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          foto_base64: reader.result,
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Validaciones
    if (!formData.nombre.trim() || !formData.apellido.trim() || !formData.cedula.trim()) {
      setError("Nombre, apellido y cédula son obligatorios")
      return
    }

    try {
      setSaving(true)

      if (isEdit) {
        await clientsAPI.update(id, formData)
        setSuccess("Cliente actualizado exitosamente")
      } else {
        await clientsAPI.create(formData)
        setSuccess("Cliente creado exitosamente")
        setTimeout(() => navigate("/clients"), 1500)
      }
    } catch (err) {
      const message = err.response?.data?.message || "Error al guardar el cliente"
      setError(message)
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Cargando cliente..." />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mb-4">
        <button className="btn btn-link text-secondary p-0 mb-3" onClick={() => navigate("/clients")}>
          <i className="bi bi-arrow-left me-2"></i>
          Volver a clientes
        </button>
        <h2 className="text-white mb-1">{isEdit ? "Editar Cliente" : "Nuevo Cliente"}</h2>
        <p className="text-secondary mb-0">
          {isEdit ? "Modifica los datos del cliente" : "Registra un nuevo cliente en el sistema"}
        </p>
      </div>

      {error && (
        <Alert type="danger" className="mb-4" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert type="success" className="mb-4">
          {success}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          {/* Columna izquierda - Foto */}
          <div className="col-12 col-md-4">
            <div className="vf-card p-4">
              <h5 className="text-white mb-4">Foto del Cliente</h5>

              <div
                className="mx-auto rounded-circle overflow-hidden d-flex align-items-center justify-content-center mb-3"
                style={{
                  width: "180px",
                  height: "180px",
                  background: "var(--vf-dark-secondary)",
                  border: "3px dashed var(--vf-gray-700)",
                  cursor: "pointer",
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                {formData.foto_base64 ? (
                  <img
                    src={formData.foto_base64 || "/placeholder.svg"}
                    alt="Preview"
                    className="w-100 h-100 object-fit-cover"
                  />
                ) : (
                  <div className="text-center text-secondary">
                    <i className="bi bi-camera fs-1 d-block mb-2"></i>
                    <small>Click para subir</small>
                  </div>
                )}
              </div>

              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="d-none" />

              <div className="d-grid gap-2">
                <button type="button" className="btn btn-vf-dark" onClick={() => fileInputRef.current?.click()}>
                  <i className="bi bi-upload me-2"></i>
                  Subir Imagen
                </button>
                {formData.foto_base64 && (
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => setFormData((prev) => ({ ...prev, foto_base64: "" }))}
                  >
                    <i className="bi bi-trash me-2"></i>
                    Eliminar
                  </button>
                )}
              </div>

              <small className="text-secondary d-block mt-3 text-center">Formatos: JPG, PNG. Máx: 5MB</small>
            </div>
          </div>

          {/* Columna derecha - Datos */}
          <div className="col-12 col-md-8">
            <div className="vf-card p-4">
              <h5 className="text-white mb-4">Datos Personales</h5>

              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary">Nombre *</label>
                  <input
                    type="text"
                    name="nombre"
                    className="form-control vf-input"
                    placeholder="Nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary">Apellido *</label>
                  <input
                    type="text"
                    name="apellido"
                    className="form-control vf-input"
                    placeholder="Apellido"
                    value={formData.apellido}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary">Cédula *</label>
                  <input
                    type="text"
                    name="cedula"
                    className="form-control vf-input"
                    placeholder="V-12345678"
                    value={formData.cedula}
                    onChange={handleChange}
                    required
                    disabled={isEdit}
                  />
                  {isEdit && <small className="text-muted">La cédula no se puede modificar</small>}
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary">Teléfono</label>
                  <input
                    type="tel"
                    name="telefono"
                    className="form-control vf-input"
                    placeholder="0414-1234567"
                    value={formData.telefono}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control vf-input"
                    placeholder="correo@ejemplo.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary">Fecha de Nacimiento</label>
                  <input
                    type="date"
                    name="fecha_nacimiento"
                    className="form-control vf-input"
                    value={formData.fecha_nacimiento}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label text-secondary">Dirección</label>
                  <textarea
                    name="direccion"
                    className="form-control vf-input"
                    placeholder="Dirección completa"
                    rows="2"
                    value={formData.direccion}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <div className="form-check form-switch">
                    <input
                      type="checkbox"
                      name="activo"
                      className="form-check-input"
                      id="activoSwitch"
                      checked={formData.activo}
                      onChange={handleChange}
                      style={{
                        backgroundColor: formData.activo ? "var(--vf-primary)" : "var(--vf-gray-700)",
                        borderColor: formData.activo ? "var(--vf-primary)" : "var(--vf-gray-700)",
                      }}
                    />
                    <label className="form-check-label text-white" htmlFor="activoSwitch">
                      Cliente activo
                    </label>
                  </div>
                </div>
              </div>

              <hr className="border-secondary my-4" />

              <div className="d-flex gap-3 justify-content-end">
                <button type="button" className="btn btn-vf-dark" onClick={() => navigate("/clients")}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-vf-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg me-2"></i>
                      {isEdit ? "Actualizar" : "Crear Cliente"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Layout>
  )
}

export default ClientForm
