"use client"

import { useState, useEffect } from "react"
import Layout from "../components/common/Layout"
import Modal from "../components/common/Modal"
import LoadingSpinner from "../components/common/LoadingSpinner"
import Alert from "../components/common/Alert"
import { membershipsAPI, clientsAPI, plansAPI } from "../services/api"

const MembershipManager = () => {
  const [memberships, setMemberships] = useState([])
  const [clients, setClients] = useState([])
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [filterStatus, setFilterStatus] = useState("all")

  // Modal de nueva membresía
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    cliente_id: "",
    plan_id: "",
    fecha_inicio: new Date().toISOString().split("T")[0],
    monto_pagado: "",
    metodo_pago: "efectivo",
    notas: "",
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [membershipsRes, clientsRes, plansRes] = await Promise.all([
        membershipsAPI.getAll(),
        clientsAPI.getAll({ activo: true }),
        plansAPI.getAll({ activo: true }),
      ])
      setMemberships(membershipsRes.data?.data || [])
      setClients(clientsRes.data?.data || [])
      setPlans(plansRes.data?.data || [])
    } catch (err) {
      setError("Error al cargar los datos")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filteredMemberships = memberships.filter((m) => {
    if (filterStatus === "all") return true
    return m.estado === filterStatus
  })

  const handlePlanChange = (planId) => {
    const plan = plans.find((p) => p.id === planId)
    setFormData((prev) => ({
      ...prev,
      plan_id: planId,
      monto_pagado: plan ? plan.precio : "",
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!formData.cliente_id || !formData.plan_id) {
      setError("Selecciona un cliente y un plan")
      return
    }

    try {
      setSaving(true)
      await membershipsAPI.create({
        ...formData,
        monto_pagado: Number.parseFloat(formData.monto_pagado),
      })

      setSuccess("Membresía creada exitosamente")
      setShowModal(false)
      setFormData({
        cliente_id: "",
        plan_id: "",
        fecha_inicio: new Date().toISOString().split("T")[0],
        monto_pagado: "",
        metodo_pago: "efectivo",
        notas: "",
      })
      fetchData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.message || "Error al crear la membresía")
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm("¿Estás seguro de cancelar esta membresía?")) return

    try {
      await membershipsAPI.cancel(id)
      setSuccess("Membresía cancelada")
      fetchData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError("Error al cancelar la membresía")
    }
  }

  const getDaysLeft = (fechaVencimiento) => {
    const today = new Date()
    const expDate = new Date(fechaVencimiento)
    const diff = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24))
    return diff
  }

  const getStatusBadge = (estado, diasRestantes) => {
    if (estado === "activa") {
      if (diasRestantes <= 0) return "vf-badge-danger"
      if (diasRestantes <= 3) return "vf-badge-warning"
      return "vf-badge-success"
    }
    if (estado === "vencida") return "vf-badge-danger"
    if (estado === "suspendida") return "vf-badge-warning"
    return "vf-badge-info"
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Cargando membresías..." />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="text-white mb-1">Membresías</h2>
          <p className="text-secondary mb-0">Gestión de membresías de clientes</p>
        </div>
        <button className="btn btn-vf-primary" onClick={() => setShowModal(true)}>
          <i className="bi bi-plus-lg me-2"></i>
          Nueva Membresía
        </button>
      </div>

      {error && (
        <Alert type="danger" className="mb-4" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert type="success" className="mb-4" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Filtros */}
      <div className="vf-card p-3 mb-4">
        <div className="btn-group w-100" role="group">
          {[
            { key: "all", label: "Todas" },
            { key: "activa", label: "Activas" },
            { key: "vencida", label: "Vencidas" },
            { key: "suspendida", label: "Suspendidas" },
            { key: "cancelada", label: "Canceladas" },
          ].map(({ key, label }) => (
            <button
              key={key}
              className={`btn ${filterStatus === key ? "btn-vf-primary" : "btn-vf-dark"}`}
              onClick={() => setFilterStatus(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de membresías */}
      <div className="vf-card">
        <div className="table-responsive">
          <table className="vf-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Plan</th>
                <th>Inicio</th>
                <th>Vencimiento</th>
                <th>Días Rest.</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredMemberships.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <i className="bi bi-card-checklist fs-1 text-secondary d-block mb-3"></i>
                    <p className="text-secondary mb-0">No hay membresías registradas</p>
                  </td>
                </tr>
              ) : (
                filteredMemberships.map((membership) => {
                  const diasRestantes = getDaysLeft(membership.fecha_vencimiento)
                  return (
                    <tr key={membership.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center"
                            style={{ width: "35px", height: "35px", background: "var(--vf-gray-800)" }}
                          >
                            <i className="bi bi-person text-white small"></i>
                          </div>
                          <div>
                            <p className="mb-0 text-white">
                              {membership.cliente_nombre} {membership.cliente_apellido}
                            </p>
                            <small className="text-secondary">{membership.cliente_cedula}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="text-white">{membership.plan_nombre}</span>
                      </td>
                      <td className="text-secondary">
                        {new Date(membership.fecha_inicio).toLocaleDateString("es-ES")}
                      </td>
                      <td className="text-secondary">
                        {new Date(membership.fecha_vencimiento).toLocaleDateString("es-ES")}
                      </td>
                      <td>
                        <span className={`vf-badge ${getStatusBadge(membership.estado, diasRestantes)}`}>
                          {diasRestantes <= 0 ? "Vencida" : `${diasRestantes} días`}
                        </span>
                      </td>
                      <td>
                        <span className={`vf-badge ${getStatusBadge(membership.estado, diasRestantes)}`}>
                          {membership.estado}
                        </span>
                      </td>
                      <td>
                        {membership.estado === "activa" && (
                          <button
                            className="btn btn-sm btn-vf-dark"
                            onClick={() => handleCancel(membership.id)}
                            title="Cancelar"
                          >
                            <i className="bi bi-x-circle text-danger"></i>
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de nueva membresía */}
      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        title="Nueva Membresía"
        size="lg"
        footer={
          <>
            <button className="btn btn-vf-dark" onClick={() => setShowModal(false)}>
              Cancelar
            </button>
            <button className="btn btn-vf-primary" onClick={handleSubmit} disabled={saving}>
              {saving ? "Creando..." : "Crear Membresía"}
            </button>
          </>
        }
      >
        {error && (
          <Alert type="danger" className="mb-4">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label text-secondary">Seleccionar Cliente *</label>
              <select
                className="form-select vf-input"
                value={formData.cliente_id}
                onChange={(e) => setFormData((prev) => ({ ...prev, cliente_id: e.target.value }))}
                required
              >
                <option value="">-- Seleccionar cliente --</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.nombre} {client.apellido} - {client.cedula}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label className="form-label text-secondary">Seleccionar Plan *</label>
              <div className="row g-2">
                {plans.map((plan) => (
                  <div key={plan.id} className="col-12 col-md-4">
                    <div
                      className={`p-3 rounded cursor-pointer ${formData.plan_id === plan.id ? "border-2" : ""}`}
                      style={{
                        background: "var(--vf-dark-secondary)",
                        border:
                          formData.plan_id === plan.id ? "2px solid var(--vf-primary)" : "1px solid var(--vf-gray-700)",
                        cursor: "pointer",
                      }}
                      onClick={() => handlePlanChange(plan.id)}
                    >
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <div
                          className="rounded-circle"
                          style={{ width: "10px", height: "10px", background: plan.color || "var(--vf-primary)" }}
                        ></div>
                        <span className="text-white fw-medium">{plan.nombre}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-secondary small">{plan.duracion_dias} días</span>
                        <span style={{ color: "var(--vf-primary)" }}>${Number.parseFloat(plan.precio).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label text-secondary">Fecha de Inicio</label>
              <input
                type="date"
                className="form-control vf-input"
                value={formData.fecha_inicio}
                onChange={(e) => setFormData((prev) => ({ ...prev, fecha_inicio: e.target.value }))}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label text-secondary">Monto Pagado ($)</label>
              <input
                type="number"
                className="form-control vf-input"
                step="0.01"
                min="0"
                value={formData.monto_pagado}
                onChange={(e) => setFormData((prev) => ({ ...prev, monto_pagado: e.target.value }))}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label text-secondary">Método de Pago</label>
              <select
                className="form-select vf-input"
                value={formData.metodo_pago}
                onChange={(e) => setFormData((prev) => ({ ...prev, metodo_pago: e.target.value }))}
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="pago_movil">Pago Móvil</option>
                <option value="tarjeta">Tarjeta</option>
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label text-secondary">Notas</label>
              <input
                type="text"
                className="form-control vf-input"
                placeholder="Notas adicionales..."
                value={formData.notas}
                onChange={(e) => setFormData((prev) => ({ ...prev, notas: e.target.value }))}
              />
            </div>
          </div>
        </form>
      </Modal>
    </Layout>
  )
}

export default MembershipManager
