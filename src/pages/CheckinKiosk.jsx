"use client"

import { useState, useEffect, useCallback } from "react"
import { checkInsAPI, fingerprintAPI } from "../services/api"

const CheckinKiosk = () => {
  const [mode, setMode] = useState("idle") // idle, scanning, cedula, success, error
  const [cedula, setCedula] = useState("")
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [fingerprintStatus, setFingerprintStatus] = useState({ connected: false, capturing: false })

  // Actualizar reloj
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Verificar estado del lector al montar
  useEffect(() => {
    checkFingerprintStatus()
    
    // Verificar cada 5 segundos
    const statusInterval = setInterval(checkFingerprintStatus, 5000)
    return () => clearInterval(statusInterval)
  }, [])

  // Auto-reset después de mostrar resultado
  useEffect(() => {
    if (mode === "success" || mode === "error") {
      const timer = setTimeout(() => {
        resetKiosk()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [mode])

  const checkFingerprintStatus = async () => {
    try {
      const response = await fingerprintAPI.getStatus()
      
      if (response.data.success) {
        setFingerprintStatus(response.data.data)
      }
    } catch (error) {
      console.error('Error verificando estado del lector:', error)
      setFingerprintStatus({ connected: false, capturing: false })
    }
  }

  const resetKiosk = () => {
    setMode("idle")
    setCedula("")
    setResult(null)
  }

  const handleFingerprintScan = useCallback(async () => {
    try {
      setLoading(true)
      setMode("scanning")

      console.log('🔍 Iniciando captura de huella...')

      // Capturar huella desde el backend
      const captureResponse = await fingerprintAPI.capture(30000)

      if (!captureResponse.data.success) {
        throw new Error(captureResponse.data.message || 'Error al capturar huella')
      }

      console.log('✅ Huella capturada, realizando check-in...')

      // Hacer check-in con la huella capturada
      const checkinResponse = await checkInsAPI.checkinByFingerprint(captureResponse.data.data.template)
      const data = checkinResponse.data

      setResult({
        success: data.exitoso,
        message: data.message,
        client: data.data?.cliente,
        daysLeft: data.data?.dias_restantes,
      })

      setMode(data.exitoso ? "success" : "error")
    } catch (err) {
      console.error('❌ Error en escaneo de huella:', err)
      setResult({
        success: false,
        message: err.response?.data?.message || err.message || "Error al procesar la huella",
        client: null,
        daysLeft: null,
      })
      setMode("error")
    } finally {
      setLoading(false)
    }
  }, [])

  const handleCedulaSubmit = async (e) => {
    e.preventDefault()
    if (!cedula.trim()) return

    try {
      setLoading(true)
      const response = await checkInsAPI.checkinByCedula(cedula)
      const data = response.data

      setResult({
        success: data.exitoso,
        message: data.message,
        client: data.data?.cliente,
        daysLeft: data.data?.dias_restantes,
      })

      setMode(data.exitoso ? "success" : "error")
    } catch (err) {
      setResult({
        success: false,
        message: err.response?.data?.message || "Cliente no encontrado",
        client: null,
        daysLeft: null,
      })
      setMode("error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="vf-kiosk">
      {/* Header con logo y hora */}
      <div className="position-absolute top-0 start-0 end-0 p-4 d-flex justify-content-between align-items-center">
        <img
          src="/logo.png"
          alt="VIDA FIT"
          style={{ maxHeight: "50px" }}
          onError={(e) => {
            e.target.style.display = "none"
          }}
        />
        <div className="text-end">
          <div className="fs-4 text-white fw-bold">
            {currentTime.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
          </div>
          <small className="text-secondary">
            {currentTime.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}
          </small>
        </div>
      </div>

      {/* Indicador de estado del lector */}
      <div className="position-absolute top-0 start-50 translate-middle-x mt-2">
        <small className={`badge ${fingerprintStatus.connected ? 'bg-success' : 'bg-danger'}`}>
          <i className={`bi bi-fingerprint me-1`}></i>
          {fingerprintStatus.connected ? 'Lector conectado' : 'Lector desconectado'}
        </small>
      </div>

      {/* Contenido principal */}
      <div className="text-center px-4" style={{ maxWidth: "500px" }}>
        {/* Modo: Idle - Esperando huella */}
        {mode === "idle" && (
          <>
            <h2 className="text-white mb-2">Bienvenido</h2>
            <p className="text-secondary mb-5">Coloca tu huella para registrar entrada</p>

            <div
              className="vf-fingerprint-area mx-auto mb-4"
              onClick={fingerprintStatus.connected ? handleFingerprintScan : null}
              style={{ 
                cursor: fingerprintStatus.connected ? "pointer" : "not-allowed",
                opacity: fingerprintStatus.connected ? 1 : 0.5 
              }}
            >
              <i className="bi bi-fingerprint"></i>
            </div>

            {fingerprintStatus.connected ? (
              <p className="text-secondary small mb-4">Toca el sensor de huella para continuar</p>
            ) : (
              <p className="text-warning small mb-4">
                <i className="bi bi-exclamation-triangle me-2"></i>
                Lector de huellas desconectado. Usa cédula o contacta al administrador.
              </p>
            )}

            <button className="btn btn-vf-outline" onClick={() => setMode("cedula")}>
              <i className="bi bi-credit-card me-2"></i>
              Usar Cédula
            </button>
          </>
        )}

        {/* Modo: Scanning */}
        {mode === "scanning" && (
          <>
            <div className="vf-fingerprint-area scanning mx-auto mb-4">
              <div className="vf-spinner" style={{ width: "60px", height: "60px" }}></div>
            </div>
            <h3 className="text-white">Capturando huella...</h3>
            <p className="text-secondary">Coloca tu dedo en el sensor y mantén presionado</p>
            <p className="text-secondary small">Esto puede tardar unos segundos...</p>
          </>
        )}

        {/* Modo: Entrada por cédula */}
        {mode === "cedula" && (
          <>
            <h2 className="text-white mb-2">Ingresa tu Cédula</h2>
            <p className="text-secondary mb-4">Escribe tu número de cédula</p>

            <form onSubmit={handleCedulaSubmit}>
              <input
                type="text"
                className="form-control vf-input text-center fs-4 mb-4"
                placeholder="V-12345678"
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
                autoFocus
                style={{ maxWidth: "300px", margin: "0 auto" }}
              />

              <div className="d-flex gap-3 justify-content-center">
                <button type="button" className="btn btn-vf-dark" onClick={resetKiosk}>
                  <i className="bi bi-arrow-left me-2"></i>
                  Volver
                </button>
                <button type="submit" className="btn btn-vf-primary" disabled={loading || !cedula.trim()}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Verificando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg me-2"></i>
                      Entrar
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}

        {/* Modo: Success */}
        {mode === "success" && result && (
          <div className="vf-checkin-success">
            <div className="icon-success">
              <i className="bi bi-check-lg"></i>
            </div>

            <h2 className="text-white mb-2">¡Bienvenido{result.client?.nombre ? `, ${result.client.nombre}` : ""}!</h2>

            <p style={{ color: "var(--vf-primary)" }} className="fs-5 mb-4">
              {result.message}
            </p>

            {result.daysLeft !== null && (
              <div className="p-4 rounded mb-4" style={{ background: "var(--vf-dark-secondary)" }}>
                <p className="text-secondary mb-1">Días restantes de membresía</p>
                <span
                  className="display-4 fw-bold"
                  style={{ color: result.daysLeft <= 3 ? "var(--vf-warning)" : "var(--vf-primary)" }}
                >
                  {result.daysLeft}
                </span>
                <span className="text-secondary fs-5 ms-2">días</span>
              </div>
            )}

            <p className="text-secondary small">Regresando en 5 segundos...</p>
          </div>
        )}

        {/* Modo: Error */}
        {mode === "error" && result && (
          <div className="vf-checkin-success">
            <div className="icon-success" style={{ background: "var(--vf-danger)" }}>
              <i className="bi bi-x-lg"></i>
            </div>

            <h2 className="text-white mb-2">Acceso Denegado</h2>

            <p className="text-danger fs-5 mb-4">{result.message}</p>

            <p className="text-secondary mb-4">Por favor, acércate a recepción para más información.</p>

            <button className="btn btn-vf-outline" onClick={resetKiosk}>
              <i className="bi bi-arrow-left me-2"></i>
              Intentar de nuevo
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="position-absolute bottom-0 start-0 end-0 p-4 text-center">
        <p className="text-secondary small mb-0">VIDA FIT - Sistema de Check-in | {new Date().getFullYear()}</p>
      </div>
    </div>
  )
}

export default CheckinKiosk