"use client"

const Alert = ({ type = "info", children, onClose, className = "" }) => {
  const typeClasses = {
    success: "vf-alert-success",
    warning: "vf-alert-warning",
    danger: "vf-alert-danger",
    info: "vf-alert-info",
  }

  const icons = {
    success: "bi-check-circle",
    warning: "bi-exclamation-triangle",
    danger: "bi-x-circle",
    info: "bi-info-circle",
  }

  return (
    <div className={`vf-alert ${typeClasses[type]} d-flex align-items-center gap-3 ${className}`}>
      <i className={`bi ${icons[type]} fs-5`}></i>
      <div className="flex-grow-1">{children}</div>
      {onClose && <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>}
    </div>
  )
}

export default Alert
