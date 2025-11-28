"use client"

import { useState, useEffect } from "react"
import Layout from "../components/common/Layout"
import LoadingSpinner from "../components/common/LoadingSpinner"
import Alert from "../components/common/Alert"
import { checkInsAPI, membershipsAPI, clientsAPI } from "../services/api"

const StatCard = ({ icon, iconColor, title, value, subtitle, trend }) => (
  <div className="vf-stat-card">
    <div className="d-flex align-items-start justify-content-between">
      <div className={`vf-stat-icon ${iconColor}`}>
        <i className={`bi ${icon}`}></i>
      </div>
      {trend && (
        <span className={`vf-badge ${trend > 0 ? "vf-badge-success" : "vf-badge-danger"}`}>
          <i className={`bi ${trend > 0 ? "bi-arrow-up" : "bi-arrow-down"} me-1`}></i>
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <h3 className="text-white mt-3 mb-1">{value}</h3>
    <p className="text-secondary mb-0 small">{title}</p>
    {subtitle && <small className="text-muted">{subtitle}</small>}
  </div>
)

const ExpiringMembershipCard = ({ membership }) => {
  const daysLeft = Math.ceil((new Date(membership.fecha_vencimiento) - new Date()) / (1000 * 60 * 60 * 24))

  const getBadgeClass = () => {
    if (daysLeft <= 1) return "vf-badge-danger"
    if (daysLeft <= 3) return "vf-badge-warning"
    return "vf-badge-info"
  }

  return (
    <div
      className="d-flex align-items-center justify-content-between p-3 rounded mb-2"
      style={{ background: "var(--vf-dark-secondary)" }}
    >
      <div className="d-flex align-items-center gap-3">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: "40px", height: "40px", background: "var(--vf-gray-800)" }}
        >
          <i className="bi bi-person text-white"></i>
        </div>
        <div>
          <p className="mb-0 text-white fw-medium">
            {membership.cliente_nombre} {membership.cliente_apellido}
          </p>
          <small className="text-secondary">{membership.plan_nombre}</small>
        </div>
      </div>
      <span className={`vf-badge ${getBadgeClass()}`}>
        {daysLeft <= 0 ? "Vencida" : `${daysLeft} día${daysLeft !== 1 ? "s" : ""}`}
      </span>
    </div>
  )
}

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalClients: 0,
    activeClients: 0,
    todayCheckins: 0,
    expiringMemberships: 0,
  })
  const [expiringList, setExpiringList] = useState([])
  const [recentCheckins, setRecentCheckins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [clientsRes, checkinsRes, membershipsRes] = await Promise.all([
        clientsAPI.getAll({ activo: true }),
        checkInsAPI.getTodayCount(),
        membershipsAPI.getExpiring(),
      ])

      setStats({
        totalClients: clientsRes.data?.data?.length || 0,
        activeClients: clientsRes.data?.data?.filter((c) => c.membresia_activa).length || 0,
        todayCheckins: checkinsRes.data?.data?.count || 0,
        expiringMemberships: membershipsRes.data?.data?.length || 0,
      })

      setExpiringList(membershipsRes.data?.data?.slice(0, 5) || [])

      // Obtener últimos check-ins
      const recentRes = await checkInsAPI.getAll({ limit: 5 })
      setRecentCheckins(recentRes.data?.data?.slice(0, 5) || [])
    } catch (err) {
      console.error("Error fetching dashboard data:", err)
      setError("Error al cargar los datos del dashboard")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Cargando dashboard..." />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mb-4">
        <h2 className="text-white mb-1">Dashboard</h2>
        <p className="text-secondary">Resumen general del gimnasio</p>
      </div>

      {error && (
        <Alert type="danger" className="mb-4" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Stats Grid */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon="bi-people"
            iconColor="green"
            title="Clientes Activos"
            value={stats.activeClients}
            subtitle={`${stats.totalClients} total registrados`}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon="bi-door-open"
            iconColor="blue"
            title="Check-ins Hoy"
            value={stats.todayCheckins}
            subtitle="Entradas registradas"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon="bi-exclamation-triangle"
            iconColor="yellow"
            title="Por Vencer"
            value={stats.expiringMemberships}
            subtitle="Próximos 7 días"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon="bi-calendar-check"
            iconColor="green"
            title="Membresías Activas"
            value={stats.activeClients}
            subtitle="Con plan vigente"
          />
        </div>
      </div>

      {/* Content Row */}
      <div className="row g-4">
        {/* Membresías por vencer */}
        <div className="col-12 col-lg-6">
          <div className="vf-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h5 className="text-white mb-0">
                <i className="bi bi-clock-history me-2 text-warning"></i>
                Membresías por Vencer
              </h5>
              <a href="/memberships" className="btn btn-sm btn-vf-outline">
                Ver todas
              </a>
            </div>

            {expiringList.length === 0 ? (
              <div className="text-center py-5 text-secondary">
                <i className="bi bi-check-circle fs-1 mb-3 d-block"></i>
                <p className="mb-0">No hay membresías próximas a vencer</p>
              </div>
            ) : (
              <div>
                {expiringList.map((membership) => (
                  <ExpiringMembershipCard key={membership.id} membership={membership} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Últimos Check-ins */}
        <div className="col-12 col-lg-6">
          <div className="vf-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h5 className="text-white mb-0">
                <i className="bi bi-clock me-2" style={{ color: "var(--vf-primary)" }}></i>
                Últimos Check-ins
              </h5>
            </div>

            {recentCheckins.length === 0 ? (
              <div className="text-center py-5 text-secondary">
                <i className="bi bi-door-closed fs-1 mb-3 d-block"></i>
                <p className="mb-0">No hay check-ins registrados hoy</p>
              </div>
            ) : (
              <div>
                {recentCheckins.map((checkin) => (
                  <div
                    key={checkin.id}
                    className="d-flex align-items-center justify-content-between p-3 rounded mb-2"
                    style={{ background: "var(--vf-dark-secondary)" }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                          width: "40px",
                          height: "40px",
                          background: checkin.exitoso ? "rgba(74, 222, 128, 0.2)" : "rgba(239, 68, 68, 0.2)",
                        }}
                      >
                        <i
                          className={`bi ${checkin.exitoso ? "bi-check" : "bi-x"}`}
                          style={{ color: checkin.exitoso ? "var(--vf-primary)" : "var(--vf-danger)" }}
                        ></i>
                      </div>
                      <div>
                        <p className="mb-0 text-white">{checkin.cliente_nombre}</p>
                        <small className="text-secondary">
                          {new Date(checkin.fecha_hora).toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {" - "}
                          {checkin.metodo === "huella" ? "Huella" : checkin.metodo === "cedula" ? "Cédula" : "Manual"}
                        </small>
                      </div>
                    </div>
                    <span className={`vf-badge ${checkin.exitoso ? "vf-badge-success" : "vf-badge-danger"}`}>
                      {checkin.exitoso ? "OK" : "Denegado"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="row g-4 mt-2">
        <div className="col-12">
          <div className="vf-card p-4">
            <h5 className="text-white mb-4">
              <i className="bi bi-lightning-charge me-2" style={{ color: "var(--vf-primary)" }}></i>
              Accesos Rápidos
            </h5>
            <div className="row g-3">
              <div className="col-6 col-md-3">
                <a
                  href="/clients/new"
                  className="btn btn-vf-dark w-100 py-3 d-flex flex-column align-items-center gap-2"
                >
                  <i className="bi bi-person-plus fs-4" style={{ color: "var(--vf-primary)" }}></i>
                  <span>Nuevo Cliente</span>
                </a>
              </div>
              <div className="col-6 col-md-3">
                <a
                  href="/memberships"
                  className="btn btn-vf-dark w-100 py-3 d-flex flex-column align-items-center gap-2"
                >
                  <i className="bi bi-card-checklist fs-4" style={{ color: "var(--vf-info)" }}></i>
                  <span>Nueva Membresía</span>
                </a>
              </div>
              <div className="col-6 col-md-3">
                <a href="/products" className="btn btn-vf-dark w-100 py-3 d-flex flex-column align-items-center gap-2">
                  <i className="bi bi-box-seam fs-4" style={{ color: "var(--vf-warning)" }}></i>
                  <span>Vender Producto</span>
                </a>
              </div>
              <div className="col-6 col-md-3">
                <a
                  href="/kiosk"
                  target="_blank"
                  className="btn btn-vf-dark w-100 py-3 d-flex flex-column align-items-center gap-2"
                  rel="noreferrer"
                >
                  <i className="bi bi-fingerprint fs-4" style={{ color: "var(--vf-primary)" }}></i>
                  <span>Abrir Kiosk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Dashboard
