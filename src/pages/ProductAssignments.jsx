"use client"

import { useState, useEffect } from "react"
import Layout from "../components/common/Layout"
import Modal from "../components/common/Modal"
import LoadingSpinner from "../components/common/LoadingSpinner"
import Alert from "../components/common/Alert"
import { productAssignmentsAPI } from "../services/api"

const ProductAssignments = () => {
  const [assignments, setAssignments] = useState([])
  const [stats, setStats] = useState({
    total_ventas: 0,
    ventas_pendientes: 0,
    ventas_pagadas: 0,
    total_pendiente: 0,
    total_cobrado: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [filterStatus, setFilterStatus] = useState("all") // all, pendiente, pagado, cancelado

  // Modal de confirmación de pago
  const [payModal, setPayModal] = useState({ show: false, assignment: null })
  const [cancelModal, setCancelModal] = useState({ show: false, assignment: null })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      const filters = filterStatus !== "all" ? { estado: filterStatus } : {}
      
      const [assignmentsRes, statsRes] = await Promise.all([
        productAssignmentsAPI.getAll(filters),
        productAssignmentsAPI.getStats(),
      ])

      setAssignments(assignmentsRes.data?.data || [])
      setStats(statsRes.data?.data || stats)
    } catch (err) {
      console.error("Error fetching assignments:", err)
      setError("Error al cargar los datos")
    } finally {
      setLoading(false)
    }
  }

  // Actualizar cuando cambie el filtro
  useEffect(() => {
    if (!loading) {
      fetchData()
    }
  }, [filterStatus])

  const handleMarkAsPaid = async () => {
    if (!payModal.assignment) return

    try {
      await productAssignmentsAPI.markAsPaid(payModal.assignment.id)
      setSuccess("Pago registrado exitosamente")
      setPayModal({ show: false, assignment: null })
      fetchData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.message || "Error al registrar el pago")
    }
  }

  const handleCancel = async () => {
    if (!cancelModal.assignment) return

    try {
      await productAssignmentsAPI.cancel(cancelModal.assignment.id)
      setSuccess("Venta cancelada y stock restaurado")
      setCancelModal({ show: false, assignment: null })
      fetchData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.message || "Error al cancelar la venta")
    }
  }

  const getStatusBadge = (estado) => {
    const badges = {
      pendiente: { class: "vf-badge-warning", text: "Pendiente", icon: "bi-clock" },
      pagado: { class: "vf-badge-success", text: "Pagado", icon: "bi-check-circle" },
      cancelado: { class: "vf-badge-danger", text: "Cancelado", icon: "bi-x-circle" },
    }
    const badge = badges[estado] || badges.pendiente
    return (
      <span className={`vf-badge ${badge.class}`}>
        <i className={`bi ${badge.icon} me-1`}></i>
        {badge.text}
      </span>
    )
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Cargando productos fiados..." />
      </Layout>
    )
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-white mb-1">Productos Fiados</h2>
        <p className="text-secondary">Gestión de productos vendidos y pagos pendientes</p>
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

      {/* Stats Cards */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="vf-stat-card">
            <div className="vf-stat-icon blue">
              <i className="bi bi-cart"></i>
            </div>
            <h3 className="text-white mt-3 mb-1">{stats.total_ventas || 0}</h3>
            <p className="text-secondary mb-0 small">Total Ventas</p>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="vf-stat-card">
            <div className="vf-stat-icon yellow">
              <i className="bi bi-clock-history"></i>
            </div>
            <h3 className="text-white mt-3 mb-1">{stats.ventas_pendientes || 0}</h3>
            <p className="text-secondary mb-0 small">Pendientes de Pago</p>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="vf-stat-card">
            <div className="vf-stat-icon red">
              <i className="bi bi-currency-dollar"></i>
            </div>
            <h3 className="text-white mt-3 mb-1">
              ${parseFloat(stats.total_pendiente || 0).toFixed(2)}
            </h3>
            <p className="text-secondary mb-0 small">Total por Cobrar</p>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="vf-stat-card">
            <div className="vf-stat-icon green">
              <i className="bi bi-cash-stack"></i>
            </div>
            <h3 className="text-white mt-3 mb-1">
              ${parseFloat(stats.total_cobrado || 0).toFixed(2)}
            </h3>
            <p className="text-secondary mb-0 small">Total Cobrado</p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="vf-card p-3 mb-4">
        <div className="d-flex gap-2 flex-wrap">
          <button
            className={`btn ${filterStatus === "all" ? "btn-vf-primary" : "btn-vf-dark"}`}
            onClick={() => setFilterStatus("all")}
          >
            <i className="bi bi-list-ul me-2"></i>
            Todas
          </button>
          <button
            className={`btn ${filterStatus === "pendiente" ? "btn-vf-primary" : "btn-vf-dark"}`}
            onClick={() => setFilterStatus("pendiente")}
          >
            <i className="bi bi-clock me-2"></i>
            Pendientes
          </button>
          <button
            className={`btn ${filterStatus === "pagado" ? "btn-vf-primary" : "btn-vf-dark"}`}
            onClick={() => setFilterStatus("pagado")}
          >
            <i className="bi bi-check-circle me-2"></i>
            Pagadas
          </button>
          <button
            className={`btn ${filterStatus === "cancelado" ? "btn-vf-primary" : "btn-vf-dark"}`}
            onClick={() => setFilterStatus("cancelado")}
          >
            <i className="bi bi-x-circle me-2"></i>
            Canceladas
          </button>
        </div>
      </div>

      {/* Tabla de asignaciones */}
      <div className="vf-card">
        {assignments.length === 0 ? (
          <div className="p-5 text-center">
            <i className="bi bi-cart-x fs-1 text-secondary mb-3 d-block"></i>
            <p className="text-secondary mb-0">No hay productos fiados registrados</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="vf-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio Unit.</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td>
                      <small className="text-secondary">
                        {formatDate(assignment.fecha_venta)}
                      </small>
                    </td>
                    <td>
                      <div>
                        <p className="mb-0 text-white">{assignment.cliente_nombre}</p>
                        <small className="text-secondary">{assignment.cliente_cedula}</small>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {assignment.producto_imagen && (
                          <div
                            className="rounded overflow-hidden"
                            style={{ width: "32px", height: "32px", flexShrink: 0 }}
                          >
                            <img
                              src={assignment.producto_imagen}
                              alt={assignment.producto_nombre}
                              className="w-100 h-100 object-fit-cover"
                            />
                          </div>
                        )}
                        <span>{assignment.producto_nombre}</span>
                      </div>
                    </td>
                    <td className="text-white">{assignment.cantidad}</td>
                    <td className="text-white">
                      ${parseFloat(assignment.precio_unitario).toFixed(2)}
                    </td>
                    <td>
                      <span className="fw-bold" style={{ color: "var(--vf-primary)" }}>
                        ${parseFloat(assignment.total).toFixed(2)}
                      </span>
                    </td>
                    <td>{getStatusBadge(assignment.estado_pago)}</td>
                    <td>
                      <div className="d-flex gap-2">
                        {assignment.estado_pago === "pendiente" && (
                          <>
                            <button
                              className="btn btn-sm btn-vf-primary"
                              onClick={() => setPayModal({ show: true, assignment })}
                              title="Marcar como pagado"
                            >
                              <i className="bi bi-check-lg"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-vf-dark"
                              onClick={() => setCancelModal({ show: true, assignment })}
                              title="Cancelar venta"
                            >
                              <i className="bi bi-x-lg text-danger"></i>
                            </button>
                          </>
                        )}
                        {assignment.estado_pago === "pagado" && (
                          <span className="badge bg-success">
                            <i className="bi bi-check-circle me-1"></i>
                            Pagado {assignment.fecha_pago && `el ${formatDate(assignment.fecha_pago)}`}
                          </span>
                        )}
                        {assignment.estado_pago === "cancelado" && (
                          <span className="badge bg-secondary">Cancelado</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de confirmar pago */}
      <Modal
        show={payModal.show}
        onClose={() => setPayModal({ show: false, assignment: null })}
        title="Confirmar Pago"
        footer={
          <>
            <button
              className="btn btn-vf-dark"
              onClick={() => setPayModal({ show: false, assignment: null })}
            >
              Cancelar
            </button>
            <button className="btn btn-vf-primary" onClick={handleMarkAsPaid}>
              <i className="bi bi-check-lg me-2"></i>
              Confirmar Pago
            </button>
          </>
        }
      >
        {payModal.assignment && (
          <div>
            <p className="text-secondary mb-3">
              ¿Confirmar que el cliente ha pagado este producto?
            </p>

            <div className="p-3 rounded mb-3" style={{ background: "var(--vf-dark-secondary)" }}>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-secondary">Cliente:</span>
                <span className="text-white">{payModal.assignment.cliente_nombre}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-secondary">Producto:</span>
                <span className="text-white">{payModal.assignment.producto_nombre}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-secondary">Cantidad:</span>
                <span className="text-white">{payModal.assignment.cantidad}</span>
              </div>
              <hr style={{ borderColor: "var(--vf-gray-700)" }} />
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Total a cobrar:</span>
                <span className="fw-bold fs-5" style={{ color: "var(--vf-primary)" }}>
                  ${parseFloat(payModal.assignment.total).toFixed(2)}
                </span>
              </div>
            </div>

            {payModal.assignment.notas && (
              <div className="p-2 rounded" style={{ background: "var(--vf-dark)" }}>
                <small className="text-secondary">Notas: {payModal.assignment.notas}</small>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal de cancelar venta */}
      <Modal
        show={cancelModal.show}
        onClose={() => setCancelModal({ show: false, assignment: null })}
        title="Cancelar Venta"
        footer={
          <>
            <button
              className="btn btn-vf-dark"
              onClick={() => setCancelModal({ show: false, assignment: null })}
            >
              Volver
            </button>
            <button className="btn btn-danger" onClick={handleCancel}>
              <i className="bi bi-x-lg me-2"></i>
              Cancelar Venta
            </button>
          </>
        }
      >
        {cancelModal.assignment && (
          <div>
            <div className="vf-alert vf-alert-warning mb-3">
              <i className="bi bi-exclamation-triangle me-2"></i>
              Esta acción devolverá el stock del producto.
            </div>

            <p className="text-secondary mb-3">
              ¿Estás seguro de que deseas cancelar esta venta?
            </p>

            <div className="p-3 rounded" style={{ background: "var(--vf-dark-secondary)" }}>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-secondary">Cliente:</span>
                <span className="text-white">{cancelModal.assignment.cliente_nombre}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-secondary">Producto:</span>
                <span className="text-white">{cancelModal.assignment.producto_nombre}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Cantidad a devolver:</span>
                <span className="text-white fw-bold">{cancelModal.assignment.cantidad}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  )
}

export default ProductAssignments