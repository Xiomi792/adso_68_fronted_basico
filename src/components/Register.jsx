
import { useState } from 'react'
import { register } from '../services/registerService.js'

const Register = ({ onLoginClick }) => {
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [claveRegistro, setClaveRegistro] = useState('')
  const [mensajeRegistro, setMensajeRegistro] = useState('')

  const onSubmitRegistro = async (e) => {
    e.preventDefault()

    const data = await register(
      nombre.trim(),
      correo.trim().toLowerCase(),
      claveRegistro
    )

    setMensajeRegistro(data.message)

  }

  return (
    <div className="auth-card">
      <div className="auth-header">
        <p className="eyebrow">Nuevo usuario</p>
        <h2>Registrarse</h2>
      </div>

      <form className="auth-form" onSubmit={onSubmitRegistro}>
        <label>
          Nombre completo
          <input
            type="text"
            name="nombre"
            id="nombre"
            placeholder="Nombre completo"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </label>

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
            placeholder="Mínimo 8 caracteres"
            value={claveRegistro}
            onChange={(e) => setClaveRegistro(e.target.value)}
            minLength={8}
            required
          />
        </label>

        <button type="submit" className="primary-button">
          Registrarse
        </button>
      </form>

      <p className="auth-message">{mensajeRegistro}</p>

      <button type="button" className="link-button" onClick={onLoginClick}>
        Ya tengo una cuenta
      </button>
    </div>
  )
}

export { Register }

