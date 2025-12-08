import axios from "axios"

// Configuración base de la API
const API_URL = import.meta.env.VITE_API_URL || "https://vidafit-backend-production.up.railway.app/api"

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Interceptor para agregar token JWT a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("vidafit_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      console.log("Token inválido o expirado, limpiando sesión...")
      localStorage.removeItem("vidafit_token")
      localStorage.removeItem("vidafit_user")
      
      // Solo redirigir si no estamos ya en login
      if (window.location.pathname !== "/login" && window.location.pathname !== "/") {
        window.location.href = "/login"
      }
    }
    return Promise.reject(error)
  },
)

// =============================================
// HELPER FUNCTIONS (Opcional - para uso directo si es necesario)
// =============================================
export const isAuthenticated = () => {
  const token = localStorage.getItem("vidafit_token")
  return !!token
}

export const getCurrentUser = () => {
  const user = localStorage.getItem("vidafit_user")
  try {
    return user ? JSON.parse(user) : null
  } catch (error) {
    console.error("Error parsing user from localStorage:", error)
    return null
  }
}

// =============================================
// AUTH API
// =============================================
export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  getProfile: () => api.get("/auth/profile"),
  updatePassword: (passwords) => api.put("/auth/password", passwords),
}

// =============================================
// CLIENTS API
// =============================================
export const clientsAPI = {
  getAll: (params) => api.get("/clients", { params }),
  getById: (id) => api.get(`/clients/${id}`),
  create: (clientData) => api.post("/clients", clientData),
  update: (id, clientData) => api.put(`/clients/${id}`, clientData),
  delete: (id) => api.delete(`/clients/${id}`),
  findByCedula: (cedula) => api.get(`/clients/cedula/${cedula}`),
  findByFingerprint: (huellaTemplate) => api.post("/clients/fingerprint/search", { huella_template: huellaTemplate }),
  updateFingerprint: (id, huellaTemplate) => api.put(`/clients/${id}/fingerprint`, { huella_template: huellaTemplate }),
}

// =============================================
// PLANS API
// =============================================
export const plansAPI = {
  getAll: (params) => api.get("/plans", { params }),
  getById: (id) => api.get(`/plans/${id}`),
  create: (planData) => api.post("/plans", planData),
  update: (id, planData) => api.put(`/plans/${id}`, planData),
  delete: (id) => api.delete(`/plans/${id}`),
}

// =============================================
// MEMBERSHIPS API
// =============================================
export const membershipsAPI = {
  getAll: (params) => api.get("/memberships", { params }),
  getById: (id) => api.get(`/memberships/${id}`),
  getByClient: (clientId, params) => api.get(`/memberships/client/${clientId}`, { params }),
  create: (membershipData) => api.post("/memberships", membershipData),
  update: (id, membershipData) => api.put(`/memberships/${id}`, membershipData),
  cancel: (id) => api.post(`/memberships/${id}/cancel`),
  suspend: (id) => api.post(`/memberships/${id}/suspend`),
  reactivate: (id) => api.post(`/memberships/${id}/reactivate`),
  getExpiring: () => api.get("/memberships", { params: { vencimiento_proximo: true } }),
}

// =============================================
// CHECK-INS API
// =============================================
export const checkInsAPI = {
  getAll: (params) => api.get("/checkins", { params }),
  create: (checkInData) => api.post("/checkins", checkInData),
  checkinByFingerprint: (huellaTemplate) => api.post("/checkins/fingerprint", { huella_template: huellaTemplate }),
  checkinByCedula: (cedula) => api.post("/checkins/cedula", { cedula }),
  getTodayCount: () => api.get("/checkins/today"),
  getStats: (params) => api.get("/checkins/stats", { params }),
  getByClient: (clientId, params) => api.get(`/checkins/client/${clientId}`, { params }),
}

// =============================================
// PRODUCTS API
// =============================================
export const productsAPI = {
  getAll: (params) => api.get("/products", { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (productData) => api.post("/products", productData),
  update: (id, productData) => api.put(`/products/${id}`, productData),
  delete: (id) => api.delete(`/products/${id}`),
  updateStock: (id, quantity) => api.put(`/products/${id}/stock`, { quantity }),
  getCategories: () => api.get("/products/categories"),
  getLowStock: (threshold) => api.get("/products/low-stock", { params: { threshold } }),
}

// =============================================
// PRODUCT ASSIGNMENTS API (Productos fiados xd)
// =============================================
export const productAssignmentsAPI = {
  getAll: (params) => api.get("/product-assignments", { params }),
  getByClient: (clientId) => api.get(`/product-assignments/client/${clientId}`),
  create: (assignmentData) => api.post("/product-assignments", assignmentData),
  markAsPaid: (id) => api.put(`/product-assignments/${id}/pay`),
  cancel: (id) => api.put(`/product-assignments/${id}/cancel`),
  getPending: () => api.get("/product-assignments", { params: { estado: "pendiente" } }),
  getStats: () => api.get("/product-assignments/stats"),
}

// =============================================
// FINGERPRINT API
// =============================================
export const fingerprintAPI = {
  getStatus: () => api.get("/fingerprint/status"),
  connect: () => api.post("/fingerprint/connect"),
  disconnect: () => api.post("/fingerprint/disconnect"),
  capture: (timeout = 30000) => api.post("/fingerprint/capture", { timeout }),
  reconnect: () => api.post("/fingerprint/reconnect"),
  verify: (template) => api.post("/fingerprint/verify", { template }),
  test: () => api.post("/fingerprint/test"),
  listDevices: () => api.get("/fingerprint/devices"),
}

// =============================================
// DASHBOARD API
// =============================================
export const dashboardAPI = {
  getStats: () => api.get("/dashboard/stats"),
  getExpiringMemberships: () => api.get("/dashboard/expiring"),
  getPendingProducts: () => api.get("/dashboard/pending-products"),
  getRecentCheckins: (limit = 10) => api.get("/dashboard/recent-checkins", { params: { limit } }),
}

export default api