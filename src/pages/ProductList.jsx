"use client"

import { useState, useEffect, useRef } from "react"
import Layout from "../components/common/Layout"
import Modal from "../components/common/Modal"
import LoadingSpinner from "../components/common/LoadingSpinner"
import Alert from "../components/common/Alert"
import { productsAPI, clientsAPI, productAssignmentsAPI } from "../services/api"

const ProductList = () => {
  const [products, setProducts] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [categories, setCategories] = useState([])

  // Modal states
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleteModal, setDeleteModal] = useState({ show: false, product: null })

  // Modal de asignar producto
  const [assignModal, setAssignModal] = useState({ show: false, product: null })
  const [assignData, setAssignData] = useState({ cliente_id: "", cantidad: 1, notas: "" })

  const fileInputRef = useRef(null)

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    stock: 0,
    categoria: "",
    imagen_base64: "",
    activo: true,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [productsRes, categoriesRes, clientsRes] = await Promise.all([
        productsAPI.getAll(),
        productsAPI.getCategories(),
        clientsAPI.getAll({ activo: true }),
      ])
      setProducts(productsRes.data?.data || [])
      setCategories(categoriesRes.data?.data || [])
      setClients(clientsRes.data?.data || [])
    } catch (err) {
      setError("Error al cargar los productos")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !search ||
      product.nombre.toLowerCase().includes(search.toLowerCase()) ||
      product.descripcion?.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = !categoryFilter || product.categoria === categoryFilter
    return matchesSearch && matchesCategory
  })

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        nombre: product.nombre || "",
        descripcion: product.descripcion || "",
        precio: product.precio || "",
        stock: product.stock || 0,
        categoria: product.categoria || "",
        imagen_base64: product.imagen_base64 || "",
        activo: product.activo !== false,
      })
    } else {
      setEditingProduct(null)
      setFormData({
        nombre: "",
        descripcion: "",
        precio: "",
        stock: 0,
        categoria: "",
        imagen_base64: "",
        activo: true,
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingProduct(null)
    setError(null)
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
          imagen_base64: reader.result,
        }))
      }
      reader.readAsDataURL(file)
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
        stock: Number.parseInt(formData.stock),
      }

      if (editingProduct) {
        await productsAPI.update(editingProduct.id, dataToSend)
        setSuccess("Producto actualizado exitosamente")
      } else {
        await productsAPI.create(dataToSend)
        setSuccess("Producto creado exitosamente")
      }

      handleCloseModal()
      fetchData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar el producto")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteModal.product) return

    try {
      await productsAPI.delete(deleteModal.product.id)
      setProducts(products.filter((p) => p.id !== deleteModal.product.id))
      setDeleteModal({ show: false, product: null })
      setSuccess("Producto eliminado exitosamente")
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError("Error al eliminar el producto")
    }
  }

  const handleAssignProduct = async () => {
    if (!assignModal.product || !assignData.cliente_id) {
      setError("Selecciona un cliente")
      return
    }

    try {
      setSaving(true)
      await productAssignmentsAPI.create({
        producto_id: assignModal.product.id,
        cliente_id: assignData.cliente_id,
        cantidad: Number.parseInt(assignData.cantidad),
        precio_unitario: Number.parseFloat(assignModal.product.precio),
        notas: assignData.notas,
      })

      setSuccess(`Producto asignado al cliente exitosamente`)
      setAssignModal({ show: false, product: null })
      setAssignData({ cliente_id: "", cantidad: 1, notas: "" })
      fetchData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.message || "Error al asignar el producto")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner text="Cargando productos..." />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="text-white mb-1">Productos</h2>
          <p className="text-secondary mb-0">Gestión de productos del gimnasio</p>
        </div>
        <button className="btn btn-vf-primary" onClick={() => handleOpenModal()}>
          <i className="bi bi-plus-lg me-2"></i>
          Nuevo Producto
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

      {/* Filtros */}
      <div className="vf-card p-3 mb-4">
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <input
              type="text"
              className="form-control vf-input"
              placeholder="Buscar productos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-6">
            <select
              className="form-select vf-input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categories.map((cat, idx) => (
                <option key={idx} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid de productos */}
      <div className="row g-4">
        {filteredProducts.length === 0 ? (
          <div className="col-12">
            <div className="vf-card p-5 text-center">
              <i className="bi bi-box-seam fs-1 text-secondary mb-3 d-block"></i>
              <p className="text-secondary mb-0">No hay productos registrados</p>
            </div>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
              <div className="vf-card h-100 overflow-hidden">
                <div className="position-relative" style={{ height: "160px", background: "var(--vf-dark-secondary)" }}>
                  {product.imagen_base64 ? (
                    <img
                      src={product.imagen_base64 || "/placeholder.svg"}
                      alt={product.nombre}
                      className="w-100 h-100 object-fit-cover"
                    />
                  ) : (
                    <div className="w-100 h-100 d-flex align-items-center justify-content-center">
                      <i className="bi bi-image fs-1 text-secondary"></i>
                    </div>
                  )}

                  {product.stock <= 5 && (
                    <div className="position-absolute top-0 start-0 m-2">
                      <span className="vf-badge vf-badge-warning">Stock bajo</span>
                    </div>
                  )}

                  {!product.activo && (
                    <div className="position-absolute top-0 end-0 m-2">
                      <span className="vf-badge vf-badge-danger">Inactivo</span>
                    </div>
                  )}
                </div>

                <div className="p-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h6 className="text-white mb-1">{product.nombre}</h6>
                      {product.categoria && <small className="text-secondary">{product.categoria}</small>}
                    </div>
                    <span className="fs-5 fw-bold" style={{ color: "var(--vf-primary)" }}>
                      ${Number.parseFloat(product.precio).toFixed(2)}
                    </span>
                  </div>

                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="text-secondary small">
                      Stock: <span className="text-white fw-medium">{product.stock}</span>
                    </span>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-vf-primary flex-grow-1"
                      onClick={() => {
                        setAssignModal({ show: true, product })
                        setAssignData({ cliente_id: "", cantidad: 1, notas: "" })
                      }}
                      disabled={product.stock <= 0}
                    >
                      <i className="bi bi-cart-plus me-1"></i>
                      Asignar
                    </button>
                    <button className="btn btn-sm btn-vf-dark" onClick={() => handleOpenModal(product)}>
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button className="btn btn-sm btn-vf-dark" onClick={() => setDeleteModal({ show: true, product })}>
                      <i className="bi bi-trash text-danger"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de crear/editar producto */}
      <Modal
        show={showModal}
        onClose={handleCloseModal}
        title={editingProduct ? "Editar Producto" : "Nuevo Producto"}
        size="lg"
        footer={
          <>
            <button className="btn btn-vf-dark" onClick={handleCloseModal}>
              Cancelar
            </button>
            <button className="btn btn-vf-primary" onClick={handleSubmit} disabled={saving}>
              {saving ? "Guardando..." : editingProduct ? "Actualizar" : "Crear"}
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
            <div className="col-12 col-md-4">
              <div
                className="rounded overflow-hidden d-flex align-items-center justify-content-center"
                style={{
                  height: "150px",
                  background: "var(--vf-dark-secondary)",
                  border: "2px dashed var(--vf-gray-700)",
                  cursor: "pointer",
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                {formData.imagen_base64 ? (
                  <img
                    src={formData.imagen_base64 || "/placeholder.svg"}
                    alt="Preview"
                    className="w-100 h-100 object-fit-cover"
                  />
                ) : (
                  <div className="text-center text-secondary">
                    <i className="bi bi-image fs-2 d-block mb-2"></i>
                    <small>Click para subir imagen</small>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="d-none" />
            </div>

            <div className="col-12 col-md-8">
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label text-secondary">Nombre *</label>
                  <input
                    type="text"
                    name="nombre"
                    className="form-control vf-input"
                    placeholder="Nombre del producto"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-6">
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

                <div className="col-6">
                  <label className="form-label text-secondary">Stock</label>
                  <input
                    type="number"
                    name="stock"
                    className="form-control vf-input"
                    min="0"
                    value={formData.stock}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label text-secondary">Categoría</label>
              <input
                type="text"
                name="categoria"
                className="form-control vf-input"
                placeholder="Ej: Suplementos, Accesorios"
                value={formData.categoria}
                onChange={handleChange}
                list="categorias-list"
              />
              <datalist id="categorias-list">
                {categories.map((cat, idx) => (
                  <option key={idx} value={cat} />
                ))}
              </datalist>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label text-secondary">Descripción</label>
              <input
                type="text"
                name="descripcion"
                className="form-control vf-input"
                placeholder="Descripción breve"
                value={formData.descripcion}
                onChange={handleChange}
              />
            </div>

            <div className="col-12">
              <div className="form-check form-switch">
                <input
                  type="checkbox"
                  name="activo"
                  className="form-check-input"
                  id="productoActivoSwitch"
                  checked={formData.activo}
                  onChange={handleChange}
                  style={{
                    backgroundColor: formData.activo ? "var(--vf-primary)" : "var(--vf-gray-700)",
                    borderColor: formData.activo ? "var(--vf-primary)" : "var(--vf-gray-700)",
                  }}
                />
                <label className="form-check-label text-white" htmlFor="productoActivoSwitch">
                  Producto activo
                </label>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal de asignar producto a cliente */}
      <Modal
        show={assignModal.show}
        onClose={() => setAssignModal({ show: false, product: null })}
        title="Asignar Producto a Cliente"
        footer={
          <>
            <button className="btn btn-vf-dark" onClick={() => setAssignModal({ show: false, product: null })}>
              Cancelar
            </button>
            <button className="btn btn-vf-primary" onClick={handleAssignProduct} disabled={saving}>
              {saving ? "Asignando..." : "Asignar Producto"}
            </button>
          </>
        }
      >
        {assignModal.product && (
          <div>
            <div
              className="d-flex align-items-center gap-3 p-3 rounded mb-4"
              style={{ background: "var(--vf-dark-secondary)" }}
            >
              <div className="rounded overflow-hidden" style={{ width: "60px", height: "60px", flexShrink: 0 }}>
                {assignModal.product.imagen_base64 ? (
                  <img
                    src={assignModal.product.imagen_base64 || "/placeholder.svg"}
                    alt={assignModal.product.nombre}
                    className="w-100 h-100 object-fit-cover"
                  />
                ) : (
                  <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-dark">
                    <i className="bi bi-image text-secondary"></i>
                  </div>
                )}
              </div>
              <div>
                <h6 className="text-white mb-1">{assignModal.product.nombre}</h6>
                <span style={{ color: "var(--vf-primary)" }}>
                  ${Number.parseFloat(assignModal.product.precio).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label text-secondary">Seleccionar Cliente *</label>
              <select
                className="form-select vf-input"
                value={assignData.cliente_id}
                onChange={(e) => setAssignData((prev) => ({ ...prev, cliente_id: e.target.value }))}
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

            <div className="mb-3">
              <label className="form-label text-secondary">Cantidad</label>
              <input
                type="number"
                className="form-control vf-input"
                min="1"
                max={assignModal.product.stock}
                value={assignData.cantidad}
                onChange={(e) => setAssignData((prev) => ({ ...prev, cantidad: e.target.value }))}
              />
            </div>

            <div className="mb-3">
              <label className="form-label text-secondary">Notas</label>
              <textarea
                className="form-control vf-input"
                placeholder="Notas adicionales..."
                rows="2"
                value={assignData.notas}
                onChange={(e) => setAssignData((prev) => ({ ...prev, notas: e.target.value }))}
              />
            </div>

            <div className="p-3 rounded" style={{ background: "var(--vf-dark)" }}>
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Total a pagar:</span>
                <span className="fw-bold fs-5" style={{ color: "var(--vf-primary)" }}>
                  $
                  {(Number.parseFloat(assignModal.product.precio) * Number.parseInt(assignData.cantidad || 1)).toFixed(
                    2,
                  )}
                </span>
              </div>
              <small className="text-muted">El cliente pagará después (fiado)</small>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de eliminar */}
      <Modal
        show={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, product: null })}
        title="Eliminar Producto"
        footer={
          <>
            <button className="btn btn-vf-dark" onClick={() => setDeleteModal({ show: false, product: null })}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              Eliminar
            </button>
          </>
        }
      >
        <p className="text-secondary mb-0">
          ¿Estás seguro de que deseas eliminar <strong className="text-white">{deleteModal.product?.nombre}</strong>?
        </p>
      </Modal>
    </Layout>
  )
}

export default ProductList
