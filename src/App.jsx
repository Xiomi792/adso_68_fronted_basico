
import { useState } from 'react'
import './App.css'
import { Login } from './components/Login.jsx'
import { Register } from './components/Register.jsx'
import { Planes } from './components/Planes.jsx'
import { Sesiones } from './components/Sesiones.jsx'
import { Reservas } from './components/Reservas.jsx'
import { Membresias } from './components/Membresias.jsx'
import { Asistencias } from './components/Asistencias.jsx'
import { Cuentas } from './components/Cuentas.jsx'
import { Pagos } from './components/Pagos.jsx'

const menus = {
  administrador: [
    'Panel principal',
    'Planes',
    'Membresías',
    'Sesiones',
    'Reservas',
    'Asistencias',
    'Cuentas de cobro',
    'Pagos',
  ],
  entrenador: [
    'Panel principal',
    'Planes',
    'Membresías',
    'Sesiones',
    'Reservas',
    'Asistencias',
    'Pagos',
  ],
  cliente: [
    'Panel principal',
    'Planes',
    'Sesiones',
    'Mis reservas',
  ],
}

function App() {
  const [view, setView] = useState('login')
  const [usuarioActual, setUsuarioActual] = useState(null)
  const [moduloActivo, setModuloActivo] = useState('Panel principal')

  const iniciarSesion = (usuario, token) => {
    setUsuarioActual(usuario)
    localStorage.setItem('token', token)
    setModuloActivo('Panel principal')
    setView('inicio')
  }

  const cerrarSesion = () => {
    localStorage.removeItem('token')
    setUsuarioActual(null)
    setModuloActivo('Panel principal')
    setView('login')
  }

  const renderPanel = () => {
    const rol = usuarioActual?.rol?.toLowerCase()
    const opciones = menus[rol] || []

    return (
      <div className="dashboard">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">SGG</div>
            <div>
              <h2>EVOLCEP</h2>
              <span>Gestión de gimnasio</span>
            </div>
          </div>

          <p className="menu-label">MENÚ PRINCIPAL</p>

          <nav className="sidebar-menu">
            {opciones.map((opcion) => (
              <button
                key={opcion}
                type="button"
                className={
                  moduloActivo === opcion
                    ? 'menu-item active'
                    : 'menu-item'
                }
                onClick={() => setModuloActivo(opcion)}
              >
                {opcion}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="logout-button"
            onClick={cerrarSesion}
          >
            Cerrar sesión
          </button>
        </aside>

        <main className="dashboard-main">
          <header className="topbar">
            <div>
              <p className="eyebrow">Sistema de Gestión para Gimnasio</p>
              <h1>{moduloActivo}</h1>
            </div>

            <div className="user-info">
              <div className="user-avatar">
                {usuarioActual?.nombre?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <strong>{usuarioActual?.nombre}</strong>
                <span>{usuarioActual?.rol}</span>
              </div>
            </div>
          </header>

          {moduloActivo === 'Panel principal' ? (
            <section className="welcome-section">
              <div className="welcome-card">
                <p className="eyebrow">BIENVENIDO AL SGG</p>
                <h2>Hola, {usuarioActual?.nombre}</h2>
                <p>
                  Administra y consulta la información del gimnasio
                  desde un solo lugar.
                </p>
              </div>

              <div className="dashboard-cards">
                {opciones
                  .filter((opcion) => opcion !== 'Panel principal')
                  .map((opcion) => (
                    <button
                      type="button"
                      className="module-card"
                      key={opcion}
                      onClick={() => setModuloActivo(opcion)}
                    >
                      <span>{opcion}</span>
                      <strong>Consultar módulo →</strong>
                    </button>
                  ))}
              </div>
            </section>
          ) : moduloActivo === 'Planes' ? (
            <Planes />
          ) : moduloActivo === 'Sesiones' ? (
            <Sesiones />
          ) : moduloActivo === 'Reservas' || moduloActivo === 'Mis reservas' ? (
            <Reservas usuarioActual={usuarioActual} />
          ) : moduloActivo === 'Membresías' ? (
            <Membresias usuarioActual={usuarioActual} />
          ) : moduloActivo === 'Asistencias' ? (
            <Asistencias />
          ) : moduloActivo === 'Cuentas de cobro' ? (
            <Cuentas />
          ) : moduloActivo === 'Pagos' ? (
            <Pagos />
          ) : (
            <section className="module-placeholder">
              <h2>{moduloActivo}</h2>
              <p>
                Este módulo se conectará con los servicios del
                Sistema de Gestión para Gimnasio.
              </p>
              <p className="module-role">
                Usuario: {usuarioActual?.nombre} · Rol: {rol}
              </p>
            </section>
          )}
        </main>
      </div>
    )
  }

  const renderView = () => {
    if (view === 'register') {
      return (
        <Register onLoginClick={() => setView('login')} />
      )
    }

    if (view === 'inicio') {
      return renderPanel()
    }

    return (
      <Login
        onSuccess={iniciarSesion}
        onRegisterClick={() => setView('register')}
      />
    )
  }

  return <div className="app-shell">{renderView()}</div>
}

export default App

