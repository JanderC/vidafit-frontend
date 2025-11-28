"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { jwtDecode } from "jwt-decode"
import { authAPI } from "../services/api"

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Verificar token al cargar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("vidafit_token")
        const savedUser = localStorage.getItem("vidafit_user")

        if (token && savedUser) {
          // Verificar si el token no ha expirado
          const decoded = jwtDecode(token)
          const currentTime = Date.now() / 1000

          if (decoded.exp > currentTime) {
            setUser(JSON.parse(savedUser))
          } else {
            // Token expirado
            console.log("Token expirado, limpiando sesión")
            logout()
          }
        }
      } catch (err) {
        console.error("Error verificando autenticación:", err)
        logout()
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email, password) => {
    try {
      setError(null)
      setLoading(true)

      const response = await authAPI.login({ email, password })

      if (response.data.success) {
        const { token, user: userData } = response.data.data

        // IMPORTANTE: Guardar token PRIMERO en localStorage
        localStorage.setItem("vidafit_token", token)
        localStorage.setItem("vidafit_user", JSON.stringify(userData))

        // Luego actualizar el estado
        setUser(userData)

        console.log("✅ Login exitoso, token guardado")
        return { success: true }
      } else {
        throw new Error(response.data.message || "Error al iniciar sesión")
      }
    } catch (err) {
      console.error("❌ Error en login:", err)
      const message = err.response?.data?.message || err.message || "Error al iniciar sesión"
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem("vidafit_token")
    localStorage.removeItem("vidafit_user")
    setUser(null)
    console.log("🚪 Sesión cerrada")
  }

  const updatePassword = async (currentPassword, newPassword) => {
    try {
      setError(null)
      const response = await authAPI.updatePassword({ currentPassword, newPassword })

      if (response.data.success) {
        return { success: true }
      } else {
        throw new Error(response.data.message)
      }
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Error al cambiar contraseña"
      setError(message)
      return { success: false, error: message }
    }
  }

  const isAdmin = () => {
    return user?.rol === "admin"
  }

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    updatePassword,
    isAdmin,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
