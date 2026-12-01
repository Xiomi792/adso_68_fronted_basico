import { useState } from 'react'
import { login } from '../services/loginService.js'

const Login = ({ onSuccess, onRegisterClick }) => {
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [mensaje, setMensaje] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()

    const data = await login(
      correo.trim().toLowerCase(),
      clave
    )

    setMensaje(data.message)

    // Si el backend devuelve un token, el inicio de sesión fue exitoso
    if (data.token) {
      onSuccess?.(data.usuario, data.token)
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-header">
        <p className="eyebrow">Sistema de Gestión para Gimnasio</p>
        <h2>Iniciar sesión</h2>
      </div>

      <form className="auth-form" onSubmit={onSubmit}>
        <label>
          Correo electrónico
          <input
            type="email"
            name="correo"
            id="correo"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            name="clave"
            id="clave"
            placeholder="Contraseña"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            required
          />
        </label>

        <button type="submit" className="primary-button">
          Iniciar sesión
        </button>
      </form>

      <p className="auth-message">{mensaje}</p>

      <button
        type="button"
        className="link-button"
        onClick={onRegisterClick}
      >
        ¿No tienes cuenta? Regístrate
      </button>
    </div>
  )
}

export { Login }
