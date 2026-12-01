
import { useState } from 'react'
import './App.css'
import { Login } from './components/Login.jsx'
import { Register } from './components/Register.jsx'

function App() {
  const [view, setView] = useState('login')
  const [usuarioActual, setUsuarioActual] = useState(null)

  const iniciarSesion = (usuario, token) => {
    setUsuarioActual(usuario)
    setView('inicio')
  }

  const cerrarSesion = () => {
    setUsuarioActual(null)
    setView('login')
  }

  const renderView = () => {
    if (view === 'register') {
      return (
        <Register
          onLoginClick={() => setView('login')}
        />
      )
    }

    if (view === 'inicio') {
      return (
        <div className="auth-card">
          <div className="auth-header">
            <p className="eyebrow">Sistema de Gestión para Gimnasio</p>
            <h2>Bienvenido al SGG</h2>
          </div>

          <p>Hola, {usuarioActual?.nombre}</p>
          <p>Correo: {usuarioActual?.correo}</p>
          <p>Rol: {usuarioActual?.rol}</p>

          <button
            type="button"
            className="primary-button"
            onClick={cerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>
      )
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
