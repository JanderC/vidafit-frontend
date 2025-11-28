"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { checkInsAPI } from "../services/api"
// import fingerprintService from "../services/fingerprintService" // Descomentar cuando uses el lector real

const Login = () => {
  // Control de modos: 'checkin' o 'login'
  const [mode, setMode] = useState("checkin")
  
  // Estados del check-in
  const [checkinStatus, setCheckinStatus] = useState("idle") // idle, scanning, success, error
  const [checkinResult, setCheckinResult] = useState(null)
  const [cedula, setCedula] = useState("")
  const [useCedula, setUseCedula] = useState(false)
  
  // Estados del login
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState("")

  // Reloj
  const [currentTime, setCurrentTime] = useState(new Date())

  const { login } = useAuth()
  const navigate = useNavigate()

  // Actualizar reloj cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Auto-reset después de check-in exitoso o error
  useEffect(() => {
    if (checkinStatus === "success" || checkinStatus === "error") {
      const timer = setTimeout(() => {
        resetCheckin()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [checkinStatus])

  // ========== FUNCIONES DE CHECK-IN ==========

  const resetCheckin = () => {
    setCheckinStatus("idle")
    setCheckinResult(null)
    setCedula("")
    setUseCedula(false)
  }

  // Simulación de huella (para testing sin lector físico)
  const simulateFingerprint = async () => {
    try {
      setCheckinStatus("scanning")

      // Simular delay de lectura
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Simular huella aleatoria para testing
      const simulatedTemplate = btoa(Math.random().toString(36).substring(2, 15))

      const response = await checkInsAPI.checkinByFingerprint(simulatedTemplate)
      handleCheckinResponse(response.data)
    } catch (err) {
      handleCheckinError(err)
    }
  }

  // Función real con lector de huella HID
  /* DESCOMENTAR CUANDO TENGAS EL LECTOR FÍSICO:
  
  const startFingerprintCapture = async () => {
    try {
      setCheckinStatus("scanning")

      // Inicializar el servicio de huella
      const initialized = await fingerprintService.initialize()
      
      if (!initialized) {
        throw new Error("No se pudo conectar al lector de huellas")
      }

      // Configurar callback cuando se capture la huella
      fingerprintService.onCapture(async (fingerprintData) => {
        try {
          const response = await checkInsAPI.checkinByFingerprint(fingerprintData)
          handleCheckinResponse(response.data)
          fingerprintService.stopCapture()
        } catch (err) {
          handleCheckinError(err)
          fingerprintService.stopCapture()
        }
      })

      // Configurar callback de errores
      fingerprintService.onError((error) => {
        handleCheckinError(error)
        fingerprintService.stopCapture()
      })

      // Iniciar captura
      await fingerprintService.startCapture()

    } catch (err) {
      handleCheckinError(err)
    }
  }
  */

  // Check-in por cédula
  const handleCedulaCheckin = async (e) => {
    e.preventDefault()
    if (!cedula.trim()) return

    try {
      setCheckinStatus("scanning")
      const response = await checkInsAPI.checkinByCedula(cedula)
      handleCheckinResponse(response.data)
    } catch (err) {
      handleCheckinError(err)
    }
  }

  // Procesar respuesta del check-in
  const handleCheckinResponse = (data) => {
    setCheckinResult({
      success: data.exitoso,
      message: data.message,
      client: data.data?.cliente,
      daysLeft: data.data?.dias_restantes,
    })
    setCheckinStatus(data.exitoso ? "success" : "error")
  }

  // Manejar errores de check-in
  const handleCheckinError = (err) => {
    setCheckinResult({
      success: false,
      message: err.response?.data?.message || err.message || "Error al procesar el check-in",
      client: null,
      daysLeft: null,
    })
    setCheckinStatus("error")
  }

  // ========== FUNCIONES DE LOGIN ==========

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoginError("")
    setLoginLoading(true)

    const result = await login(email, password)

    if (result.success) {
      navigate("/dashboard")
    } else {
      setLoginError(result.error || "Error al iniciar sesión")
    }

    setLoginLoading(false)
  }

  // ========== RENDER DEL COMPONENTE ==========

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-4 vf-kiosk">
      {/* Header con logo y reloj */}
      <div className="position-absolute top-0 start-0 end-0 p-4 d-flex justify-content-between align-items-center">
        <img
          src="/logo.png"
          alt="VIDA FIT"
          style={{ maxHeight: "60px" }}
          onError={(e) => {
            e.target.style.display = "none"
            e.target.nextSibling.style.display = "flex"
          }}
        />
        <div className="d-none gap-2 align-items-center">
          <span className="fw-bold text-white fs-3">VIDA</span>
          <span className="fw-bold fs-3" style={{ color: "var(--vf-primary)" }}>
            FIT
          </span>
        </div>

        <div className="text-end">
          <div className="fs-4 text-white fw-bold">
            {currentTime.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
          </div>
          <small className="text-secondary">
            {currentTime.toLocaleDateString("es-ES", { 
              weekday: "long", 
              day: "numeric", 
              month: "long" 
            })}
          </small>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="w-100" style={{ maxWidth: mode === "login" ? "420px" : "500px" }}>
        
        {/* ==================== MODO CHECK-IN (PÚBLICO) ==================== */}
        {mode === "checkin" && (
          <div className="text-center">
            {/* Estado: Esperando huella */}
            {checkinStatus === "idle" && !useCedula && (
              <>
                <h2 className="text-white mb-2">Bienvenido a VIDA FIT</h2>
                <p className="text-secondary mb-5">Coloca tu huella para registrar entrada</p>

                <div
                  className="vf-fingerprint-area mx-auto mb-4"
                  onClick={simulateFingerprint}
                  // onClick={startFingerprintCapture} // DESCOMENTAR para usar lector real
                  style={{ cursor: "pointer" }}
                  title="Click para simular huella (testing)"
                >
                  <i className="bi bi-fingerprint"></i>
                </div>

                <p className="text-secondary small mb-4">
                  Toca el sensor de huella para continuar
                </p>

                <button 
                  className="btn btn-vf-outline mb-3" 
                  onClick={() => setUseCedula(true)}
                >
                  <i className="bi bi-credit-card me-2"></i>
                  Usar Cédula
                </button>

                <div className="mt-4 pt-4" style={{ borderTop: "1px solid var(--vf-gray-800)" }}>
                  <button
                    className="btn btn-vf-dark"
                    onClick={() => setMode("login")}
                  >
                    <i className="bi bi-person-badge me-2"></i>
                    Soy personal del gimnasio
                  </button>
                </div>
              </>
            )}

            {/* Estado: Escaneando */}
            {checkinStatus === "scanning" && (
              <>
                <div className="vf-fingerprint-area scanning mx-auto mb-4">
                  <div className="vf-spinner" style={{ width: "60px", height: "60px" }}></div>
                </div>
                <h3 className="text-white">Procesando...</h3>
                <p className="text-secondary">Verificando identidad</p>
              </>
            )}

            {/* Estado: Usando cédula */}
            {checkinStatus === "idle" && useCedula && (
              <>
                <h2 className="text-white mb-2">Ingresa tu Cédula</h2>
                <p className="text-secondary mb-4">Escribe tu número de cédula</p>

                <form onSubmit={handleCedulaCheckin}>
                  <input
                    type="text"
                    className="form-control vf-input text-center fs-4 mb-4"
                    placeholder="V-12345678"
                    value={cedula}
                    onChange={(e) => setCedula(e.target.value)}
                    autoFocus
                    style={{ maxWidth: "300px", margin: "0 auto" }}
                  />

                  <div className="d-flex gap-3 justify-content-center mb-4">
                    <button 
                      type="button" 
                      className="btn btn-vf-dark" 
                      onClick={() => setUseCedula(false)}
                    >
                      <i className="bi bi-arrow-left me-2"></i>
                      Volver
                    </button>
                    <button 
                      type="submit" 
                      className="btn btn-vf-primary" 
                      disabled={!cedula.trim()}
                    >
                      <i className="bi bi-check-lg me-2"></i>
                      Entrar
                    </button>
                  </div>
                </form>

                <div className="mt-4 pt-4" style={{ borderTop: "1px solid var(--vf-gray-800)" }}>
                  <button
                    className="btn btn-vf-dark"
                    onClick={() => setMode("login")}
                  >
                    <i className="bi bi-person-badge me-2"></i>
                    Soy personal del gimnasio
                  </button>
                </div>
              </>
            )}

            {/* Estado: Éxito */}
            {checkinStatus === "success" && checkinResult && (
              <div className="vf-checkin-success">
                <div className="icon-success">
                  <i className="bi bi-check-lg"></i>
                </div>

                <h2 className="text-white mb-2">
                  ¡Bienvenido{checkinResult.client?.nombre ? `, ${checkinResult.client.nombre}` : ""}!
                </h2>

                <p style={{ color: "var(--vf-primary)" }} className="fs-5 mb-4">
                  {checkinResult.message}
                </p>

                {checkinResult.daysLeft !== null && (
                  <div className="p-4 rounded mb-4 mx-auto" 
                    style={{ 
                      background: "var(--vf-dark-secondary)",
                      maxWidth: "300px"
                    }}
                  >
                    <p className="text-secondary mb-2">Días restantes de membresía</p>
                    <div>
                      <span
                        className="display-4 fw-bold"
                        style={{ 
                          color: checkinResult.daysLeft <= 3 
                            ? "var(--vf-warning)" 
                            : "var(--vf-primary)" 
                        }}
                      >
                        {checkinResult.daysLeft}
                      </span>
                      <span className="text-secondary fs-5 ms-2">días</span>
                    </div>
                  </div>
                )}

                <p className="text-secondary small">
                  Regresando en 5 segundos...
                </p>
              </div>
            )}

            {/* Estado: Error */}
            {checkinStatus === "error" && checkinResult && (
              <div className="vf-checkin-success">
                <div className="icon-success" style={{ background: "var(--vf-danger)" }}>
                  <i className="bi bi-x-lg"></i>
                </div>

                <h2 className="text-white mb-2">Acceso Denegado</h2>

                <p className="text-danger fs-5 mb-4">
                  {checkinResult.message}
                </p>

                <p className="text-secondary mb-4">
                  Por favor, acércate a recepción para más información.
                </p>

                <button className="btn btn-vf-outline" onClick={resetCheckin}>
                  <i className="bi bi-arrow-left me-2"></i>
                  Intentar de nuevo
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== MODO LOGIN (PERSONAL) ==================== */}
        {mode === "login" && (
          <>
            <div className="text-center mb-4">
              <h4 className="text-white mb-2">Acceso del Personal</h4>
              <p className="text-secondary small">Inicia sesión para acceder al sistema</p>
            </div>

            <div className="vf-card p-4 p-md-5">
              {loginError && (
                <div className="vf-alert vf-alert-danger mb-4">
                  <i className="bi bi-exclamation-circle me-2"></i>
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit}>
                <div className="mb-4">
                  <label className="form-label text-secondary small">Email</label>
                  <div className="input-group">
                    <span
                      className="input-group-text"
                      style={{
                        background: "var(--vf-dark-secondary)",
                        border: "1px solid var(--vf-gray-700)",
                        borderRight: "none",
                        color: "var(--vf-gray-400)",
                      }}
                    >
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control vf-input"
                      placeholder="correo@ejemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      style={{ borderLeft: "none" }}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label text-secondary small">Contraseña</label>
                  <div className="input-group">
                    <span
                      className="input-group-text"
                      style={{
                        background: "var(--vf-dark-secondary)",
                        border: "1px solid var(--vf-gray-700)",
                        borderRight: "none",
                        color: "var(--vf-gray-400)",
                      }}
                    >
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-control vf-input"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      style={{ borderLeft: "none", borderRight: "none" }}
                    />
                    <button
                      type="button"
                      className="input-group-text"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        background: "var(--vf-dark-secondary)",
                        border: "1px solid var(--vf-gray-700)",
                        borderLeft: "none",
                        color: "var(--vf-gray-400)",
                        cursor: "pointer",
                      }}
                    >
                      <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-vf-primary w-100 py-3 mb-3" 
                  disabled={loginLoading}
                >
                  {loginLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Ingresando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Ingresar al Sistema
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-vf-dark w-100"
                  onClick={() => {
                    setMode("checkin")
                    setLoginError("")
                  }}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Volver al Check-in
                </button>
              </form>
            </div>
          </>
        )}

        {/* Footer */}
        <p className="text-center text-secondary mt-4 small">
          VIDA FIT © {new Date().getFullYear()} - Todos los derechos reservados
        </p>
      </div>
    </div>
  )
}

export default Login