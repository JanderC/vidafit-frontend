"use client"

import { useEffect } from "react"

const Modal = ({ show, onClose, title, children, size = "md", footer }) => {
  useEffect(() => {
    if (show) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }

    return () => {
      document.body.style.overflow = "unset"
    }
  }, [show])

  if (!show) return null

  const sizeClasses = {
    sm: "modal-sm",
    md: "",
    lg: "modal-lg",
    xl: "modal-xl",
  }

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        style={{ background: "rgba(0,0,0,0.7)" }}
        onClick={onClose}
      >
        <div className={`modal-dialog modal-dialog-centered ${sizeClasses[size]}`} onClick={(e) => e.stopPropagation()}>
          <div className="modal-content vf-modal">
            <div className="modal-header">
              <h5 className="modal-title text-white">{title}</h5>
              <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </div>
        </div>
      </div>
    </>
  )
}

export default Modal
