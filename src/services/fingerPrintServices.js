/**
 * VIDA FIT - Servicio de Huella Digital HID
 * Versión mejorada con mejor manejo de errores y compatibilidad
 */

class FingerprintService {
  constructor() {
    this.device = null
    this.isConnected = false
    this.onCaptureCallback = null
    this.onErrorCallback = null
    this.isCapturing = false
  }

  /**
   * Verificar si WebHID está disponible
   * @returns {boolean}
   */
  isWebHIDSupported() {
    return typeof navigator !== 'undefined' && 'hid' in navigator
  }

  /**
   * Inicializar la conexión con el dispositivo HID
   * @returns {Promise<boolean>}
   */
  async initialize() {
    try {
      if (!this.isWebHIDSupported()) {
        throw new Error(
          "WebHID no está disponible. Use Chrome/Edge actualizado o implemente un método alternativo."
        )
      }

      // Solicitar acceso al dispositivo HID
      const devices = await navigator.hid.requestDevice({
        filters: [
          { vendorId: 0x0801 }, // HID Global
          { vendorId: 0x1050 }, // Yubico (ejemplo)
          // Agregar más vendorIds según tu dispositivo
        ],
      })

      if (devices.length === 0) {
        throw new Error("No se seleccionó ningún dispositivo HID")
      }

      this.device = devices[0]
      await this.device.open()
      this.isConnected = true

      // Configurar listener de datos
      this.device.addEventListener("inputreport", this.handleInputReport.bind(this))

      console.log("✅ Dispositivo HID conectado:", this.device.productName)
      return true
    } catch (error) {
      console.error("❌ Error al inicializar dispositivo HID:", error)
      this.isConnected = false
      
      if (this.onErrorCallback) {
        this.onErrorCallback(error)
      }
      
      return false
    }
  }

  /**
   * Manejar datos recibidos del dispositivo
   * @param {HIDInputReportEvent} event
   */
  handleInputReport(event) {
    try {
      const { data } = event
      
      if (!this.isCapturing) {
        return
      }

      const fingerprintData = this.processHIDData(data)

      if (fingerprintData && this.onCaptureCallback) {
        this.onCaptureCallback(fingerprintData)
      }
    } catch (error) {
      console.error("Error procesando datos de huella:", error)
      if (this.onErrorCallback) {
        this.onErrorCallback(error)
      }
    }
  }

  /**
   * Procesar datos raw del dispositivo HID
   * @param {DataView} data
   * @returns {string|null}
   */
  processHIDData(data) {
    try {
      // Convertir los datos a un formato utilizable
      const bytes = new Uint8Array(data.buffer)

      // Filtrar bytes vacíos o de control (ajustar según tu dispositivo)
      const validBytes = Array.from(bytes).filter(byte => byte !== 0)

      if (validBytes.length === 0) {
        return null
      }

      // Convertir a base64
      const base64 = btoa(String.fromCharCode.apply(null, validBytes))

      return base64
    } catch (error) {
      console.error("Error procesando datos HID:", error)
      return null
    }
  }

  /**
   * Registrar callback para captura de huella
   * @param {Function} callback - Función que recibe los datos de la huella
   */
  onCapture(callback) {
    if (typeof callback !== 'function') {
      throw new Error("onCapture requiere una función como argumento")
    }
    this.onCaptureCallback = callback
  }

  /**
   * Registrar callback para errores
   * @param {Function} callback - Función que recibe el error
   */
  onError(callback) {
    if (typeof callback !== 'function') {
      throw new Error("onError requiere una función como argumento")
    }
    this.onErrorCallback = callback
  }

  /**
   * Iniciar captura de huella
   * @returns {Promise<void>}
   */
  async startCapture() {
    try {
      if (!this.isConnected) {
        const initialized = await this.initialize()
        if (!initialized) {
          throw new Error("No se pudo conectar al dispositivo")
        }
      }

      this.isCapturing = true
      console.log("🔍 Esperando huella digital...")

      // Si tu dispositivo requiere un comando específico para iniciar:
      // await this.device.sendReport(reportId, commandData)
      
    } catch (error) {
      console.error("Error al iniciar captura:", error)
      this.isCapturing = false
      
      if (this.onErrorCallback) {
        this.onErrorCallback(error)
      }
      
      throw error
    }
  }

  /**
   * Detener captura de huella
   */
  async stopCapture() {
    this.isCapturing = false
    console.log("⏸️ Captura de huella detenida")
    
    // Si tu dispositivo requiere un comando específico para detener:
    // await this.device.sendReport(reportId, stopCommandData)
  }

  /**
   * Desconectar dispositivo
   */
  async disconnect() {
    try {
      if (this.device && this.isConnected) {
        this.isCapturing = false
        await this.device.close()
        this.isConnected = false
        this.device = null
        console.log("🔌 Dispositivo HID desconectado")
      }
    } catch (error) {
      console.error("Error al desconectar dispositivo:", error)
    }
  }

  /**
   * Verificar si el dispositivo está conectado
   * @returns {boolean}
   */
  isDeviceConnected() {
    return this.isConnected
  }

  /**
   * Verificar si está capturando
   * @returns {boolean}
   */
  isCurrentlyCapturing() {
    return this.isCapturing
  }

  /**
   * Obtener información del dispositivo
   * @returns {object|null}
   */
  getDeviceInfo() {
    if (!this.device) {
      return null
    }

    return {
      productName: this.device.productName,
      vendorId: this.device.vendorId,
      productId: this.device.productId,
      isConnected: this.isConnected,
      isCapturing: this.isCapturing
    }
  }
}

// Singleton del servicio
const fingerprintService = new FingerprintService()

export default fingerprintService

/**
 * IMPLEMENTACIÓN ALTERNATIVA: Simulador de Huella (Para desarrollo/testing)
 * Útil cuando no tienes el dispositivo físico disponible
 */
export class FingerprintSimulator {
  constructor() {
    this.onCaptureCallback = null
  }

  async initialize() {
    console.log("🧪 Modo simulador de huella activado")
    return true
  }

  onCapture(callback) {
    this.onCaptureCallback = callback
  }

  onError(callback) {
    // No hace nada en simulador
  }

  async startCapture() {
    console.log("🧪 Simulando captura de huella...")
    
    // Simular delay de captura
    setTimeout(() => {
      // Generar huella simulada (base64 aleatorio)
      const simulatedFingerprint = btoa(Math.random().toString(36).substring(2, 15))
      
      if (this.onCaptureCallback) {
        this.onCaptureCallback(simulatedFingerprint)
      }
    }, 1500)
  }

  async stopCapture() {
    console.log("🧪 Captura simulada detenida")
  }

  async disconnect() {
    console.log("🧪 Simulador desconectado")
  }

  isDeviceConnected() {
    return true
  }

  isWebHIDSupported() {
    return false
  }
}

// Exportar simulador para testing
export const fingerprintSimulator = new FingerprintSimulator()