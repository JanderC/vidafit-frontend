"use client"

import { useState } from "react"
import Sidebar from "./Sidebar"
import Navbar from "./Navbar"

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="d-flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-grow-1" style={{ marginLeft: "0", transition: "margin 0.3s" }}>
        <style>{`
          @media (min-width: 768px) {
            .main-content { margin-left: 280px !important; }
          }
        `}</style>
        <div className="main-content min-vh-100 d-flex flex-column">
          <Navbar onToggleSidebar={() => setSidebarOpen(true)} />
          <main className="flex-grow-1 p-4">{children}</main>
        </div>
      </div>
    </div>
  )
}

export default Layout
