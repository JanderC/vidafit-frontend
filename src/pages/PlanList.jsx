"use client"

import { useState, useEffect } from "react"
import Layout from "../components/common/Layout"
import Modal from "../components/common/Modal"
import LoadingSpinner from "../components/common/LoadingSpinner"
import Alert from "../components/common/Alert"
import { plansAPI } from "../services/api"

const PlanList = () => {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Modal states
  const [showModal, setShowModal] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteModal, setDeleteModal] = useState({ show: false, plan: null })

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    tipo: "mensual",
    duracion_dias: 30,
    precio: "",
    color: "#4ade80",
    activo: true,
  })

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      setLoading(true)
      const response = await plansAPI.getAll()
      setPlans(response.data?.data || [])
    } catch (err) {
      setError("Error al cargar los planes")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (plan = null) => {
    if (plan) {
      setEditingPlan(plan)
      setFormData({
        nombre: plan.nombre || "",
        descripcion: plan.descripcion || "",
        tipo: plan.tipo || "mensual",
        duracion_dias: plan.duracion_dias || 30,
        precio: plan.precio || "",
        color: plan.color || "#4ade80",
        activo: plan.activo !== false,
      })
    } else {
      setEditingPlan(null)
      setFormData({
        nombre: "",
        descripcion: "",
        tipo: "mensual",
        duracion_dias: 30,
        precio: "",
        color: "#4ade80",
        activo: true,
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingPlan(null)
    setError(null)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    if (name === "tipo") {
      const duraciones = {
        semanal: 7,
        mensual: 30,
        personalizado: formData.duracion_dias,
      }
      setFormData((prev) => ({
        ...prev,
        tipo: value,
        duracion_dias: duraciones[value],
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!formData.nombre.trim() || !formData.precio) {
      setError("Nombre y precio son obligatorios")
      return
    }

    try {
      setSaving(true)

      const dataToSend = {
        ...formData,
        precio: Number.parseFloat(formData.precio),
        duracion_dias: Number.parseInt(formData.duracion_dias),
      }

      if (editingPlan) {
        await plansAPI.update(editingPlan.id, dataToSend)
        setSuccess("Plan actualizado exitosamente")
      } else {
        await plansAPI.create(dataToSend)
        setSuccess("Plan creado exitosamente")
      }

      handleCloseModal()
      fetchPlans()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar el plan")
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteModal.plan) return

    try {
      await plansAPI.delete(deleteModal.plan.id)
      setPlans(plans.filter((p) => p.id !== deleteModal.plan.id))
      setDeleteModal({ show: false, plan: null })
      setSuccess("Plan eliminado exitosamente")
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError("Error al eliminar el plan")
      console.error(err)
    }
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Cargando planes..." />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="text-white mb-1">Planes</h2>
          <p className="text-secondary mb-0">Gestión de planes de membresía</p>
        </div>
        <button className="btn btn-vf-primary" onClick={() => handleOpenModal()}>
          <i className="bi bi-plus-lg me-2"></i>
          Nuevo Plan
        </button>
      </div>

      {error && !showModal && (
        <Alert type="danger" className="mb-4" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert type="success" className="mb-4" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Grid de planes */}
      <div className="row g-4">
        {plans.length === 0 ? (
          <div className="col-12">
            <div className="vf-card p-5 text-center">
              <i className="bi bi-calendar-check fs-1 text-secondary mb-3 d-block"></i>
              <p className="text-secondary mb-0">No hay planes registrados</p>
            </div>
          </div>
        ) : (
          plans.map((plan) => (
            <div key={plan.id} className="col-12 col-md-6 col-lg-4">
              <div className="vf-card p-4 h-100 position-relative">
                {!plan.activo && (
                  <div className="position-absolute top-0 end-0 m-3">
                    <span className="vf-badge vf-badge-danger">Inactivo</span>
                  </div>
                )}

                <div
                  className="rounded-circle mb-3"
                  style={{
                    width: "12px",
                    height: "12px",
                    background: plan.color || "var(--vf-primary)",
                  }}
                ></div>

                <h4 className="text-white mb-2">{plan.nombre}</h4>
                <p className="text-secondary small mb-3">{plan.descripcion || "Sin descripción"}</p>

                <div className="d-flex align-items-baseline gap-1 mb-3">
                  <span className="fs-2 fw-bold" style={{ color: "var(--vf-primary)" }}>
                    ${Number.parseFloat(plan.precio).toFixed(2)}
                  </span>
                  <span className="text-secondary">/ {plan.duracion_dias} días</span>
                </div>

                <div className="d-flex flex-wrap gap-2 mb-4">
                  <span className="vf-badge vf-badge-info">
                    {plan.tipo === "semanal" ? "Semanal" : plan.tipo === "mensual" ? "Mensual" : "Personalizado"}
                  </span>
                  <span className="vf-badge vf-badge-success">
                    <i className="bi bi-clock me-1"></i>
                    {plan.duracion_dias} días
                  </span>
                </div>

                <div className="d-flex gap-2 mt-auto">
                  <button className="btn btn-vf-dark flex-grow-1" onClick={() => handleOpenModal(plan)}>
                    <i className="bi bi-pencil me-2"></i>
                    Editar
                  </button>
                  <button className="btn btn-vf-dark" onClick={() => setDeleteModal({ show: true, plan })}>
                    <i className="bi bi-trash text-danger"></i>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de crear/editar plan */}
      <Modal
        show={showModal}
        onClose={handleCloseModal}
        title={editingPlan ? "Editar Plan" : "Nuevo Plan"}
        size="lg"
        footer={
          <>
            <button className="btn btn-vf-dark" onClick={handleCloseModal}>
              Cancelar
            </button>
            <button className="btn btn-vf-primary" onClick={handleSubmit} disabled={saving}>
              {saving ? "Guardando..." : editingPlan ? "Actualizar" : "Crear Plan"}
            </button>
          </>
        }
      >
        {error && showModal && (
          <Alert type="danger" className="mb-4">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12 col-md-8">
              <label className="form-label text-secondary">Nombre del Plan *</label>
              <input
                type="text"
                name="nombre"
                className="form-control vf-input"
                placeholder="Ej: Plan Mensual Premium"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label text-secondary">Color</label>
              <div className="d-flex gap-2">
                <input
                  type="color"
                  name="color"
                  className="form-control form-control-color"
                  value={formData.color}
                  onChange={handleChange}
                  style={{
                    width: "50px",
                    height: "42px",
                    background: "var(--vf-dark-secondary)",
                    border: "1px solid var(--vf-gray-700)",
                  }}
                />
                <input
                  type="text"
                  className="form-control vf-input flex-grow-1"
                  value={formData.color}
                  onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                />
              </div>
            </div>

            <div className="col-12">
              <label className="form-label text-secondary">Descripción</label>
              <textarea
                name="descripcion"
                className="form-control vf-input"
                placeholder="Descripción del plan..."
                rows="2"
                value={formData.descripcion}
                onChange={handleChange}
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label text-secondary">Tipo de Plan</label>
              <select name="tipo" className="form-select vf-input" value={formData.tipo} onChange={handleChange}>
                <option value="semanal">Semanal (7 días)</option>
                <option value="mensual">Mensual (30 días)</option>
                <option value="personalizado">Personalizado</option>
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label text-secondary">Duración (días)</label>
              <input
                type="number"
                name="duracion_dias"
                className="form-control vf-input"
                min="1"
                value={formData.duracion_dias}
                onChange={handleChange}
                disabled={formData.tipo !== "personalizado"}
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label text-secondary">Precio ($) *</label>
              <input
                type="number"
                name="precio"
                className="form-control vf-input"
                placeholder="0.00"
                step="0.01"
                min="0"
                value={formData.precio}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12">
              <div className="form-check form-switch">
                <input
                  type="checkbox"
                  name="activo"
                  className="form-check-input"
                  id="planActivoSwitch"
                  checked={formData.activo}
                  onChange={handleChange}
                  style={{
                    backgroundColor: formData.activo ? "var(--vf-primary)" : "var(--vf-gray-700)",
                    borderColor: formData.activo ? "var(--vf-primary)" : "var(--vf-gray-700)",
                  }}
                />
                <label className="form-check-label text-white" htmlFor="planActivoSwitch">
                  Plan activo (visible para asignar)
                </label>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal de confirmación de eliminación */}
      <Modal
        show={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, plan: null })}
        title="Eliminar Plan"
        footer={
          <>
            <button className="btn btn-vf-dark" onClick={() => setDeleteModal({ show: false, plan: null })}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              Eliminar
            </button>
          </>
        }
      >
        <p className="text-secondary mb-0">
          ¿Estás seguro de que deseas eliminar el plan{" "}
          <strong className="text-white">{deleteModal.plan?.nombre}</strong>? Esta acción no se puede deshacer.
        </p>
      </Modal>
    </Layout>
  )
}

export default PlanList
