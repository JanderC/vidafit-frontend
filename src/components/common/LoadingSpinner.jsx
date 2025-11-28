const LoadingSpinner = ({ size = "md", text = "Cargando..." }) => {
  const sizeStyles = {
    sm: { width: "24px", height: "24px" },
    md: { width: "40px", height: "40px" },
    lg: { width: "60px", height: "60px" },
  }

  return (
    <div className="d-flex flex-column align-items-center justify-content-center gap-3 py-5">
      <div className="vf-spinner" style={sizeStyles[size]}></div>
      {text && <span className="text-secondary">{text}</span>}
    </div>
  )
}

export default LoadingSpinner
