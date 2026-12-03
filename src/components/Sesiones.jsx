
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiService.js'

const Sesiones = () => {
  const [sesiones, setSesiones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [formulario, setFormulario] = useState({
    entrenador_id: '',
    nombre: '',
    descripcion: '',
    tipo: 'grupal',
    fecha: '',
    hora_inicio: '',
    hora_fin: '',
    cupo_maximo: '',
  })

  const rol = localStorage.getItem('rol')

  const cargarSesiones = async () => {
    setCargando(true)

    const resultado = await apiRequest('/api/sesiones')

    if (resultado.ok) {
      const lista = Array.isArray(resultado.data)
        ? resultado.data
        : resultado.data?.sesiones || []

      setSesiones(lista)
      setMensaje('')
    } else {
      setMensaje(resultado.message || 'No fue posible cargar las sesiones')
    }

    setCargando(false)
  }

  useEffect(() => {
    cargarSesiones()
  }, [])

  const cambiarCampo = (e) => {
    const { name, value } = e.target

    setFormulario({
      ...formulario,
      [name]: value,
    })
  }

  const registrarSesion = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setMensaje('')

    const resultado = await apiRequest('/api/sesiones', {
      method: 'POST',
      body: JSON.stringify({
        ...formulario,
        entrenador_id: Number(formulario.entrenador_id),
        cupo_maximo: Number(formulario.cupo_maximo),
      }),
    })

    if (resultado.ok) {
      setMensaje('Sesión registrada exitosamente')

      setFormulario({
        entrenador_id: '',
        nombre: '',
        descripcion: '',
        tipo: 'grupal',
        fecha: '',
        hora_inicio: '',
        hora_fin: '',
        cupo_maximo: '',
      })

      await cargarSesiones()
    } else {
      setMensaje(resultado.message || 'No fue posible registrar la sesión')
    }

    setGuardando(false)
  }

  const formatoFecha = (fecha) => {
    if (!fecha) return ''

    const fechaLocal = String(fecha).slice(0, 10)
    const [anio, mes, dia] = fechaLocal.split('-')

    return `${dia}/${mes}/${anio}`
  }

  return (
    <section className="sesiones-container">
      <div className="module-placeholder">
        <h2>Sesiones de entrenamiento</h2>
        <p>Consulta las sesiones programadas en el gimnasio.</p>

        {cargando ? (
          <p>Cargando sesiones...</p>
        ) : mensaje && sesiones.length === 0 ? (
          <p>{mensaje}</p>
        ) : sesiones.length === 0 ? (
          <p>No hay sesiones registradas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sesión</th>
                  <th>Entrenador</th>
                  <th>Tipo</th>
                  <th>Fecha</th>
                  <th>Horario</th>
                  <th>Cupo</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {sesiones.map((sesion) => (
                  <tr key={sesion.id}>
                    <td>{sesion.nombre}</td>
                    <td>{sesion.entrenador}</td>
                    <td>{sesion.tipo}</td>
                    <td>{formatoFecha(sesion.fecha)}</td>
                    <td>
                      {String(sesion.hora_inicio).slice(0, 5)}
                      {' - '}
                      {String(sesion.hora_fin).slice(0, 5)}
                    </td>
                    <td>{sesion.cupo_maximo}</td>
                    <td>{sesion.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(rol === 'administrador' || rol === 'entrenador') && (
        <div className="module-placeholder">
          <h2>Registrar nueva sesión</h2>

          <form className="auth-form" onSubmit={registrarSesion}>
            <label>
              ID del entrenador
              <input
                type="number"
                name="entrenador_id"
                value={formulario.entrenador_id}
                onChange={cambiarCampo}
                min="1"
                required
              />
            </label>

            <label>
              Nombre de la sesión
              <input
                type="text"
                name="nombre"
                value={formulario.nombre}
                onChange={cambiarCampo}
                required
              />
            </label>

            <label>
              Descripción
              <input
                type="text"
                name="descripcion"
                value={formulario.descripcion}
                onChange={cambiarCampo}
              />
            </label>

            <label>
              Tipo de sesión
              <select
                name="tipo"
                value={formulario.tipo}
                onChange={cambiarCampo}
                required
              >
                <option value="grupal">Grupal</option>
                <option value="personalizada">Personalizada</option>
              </select>
            </label>

            <label>
              Fecha
              <input
                type="date"
                name="fecha"
                value={formulario.fecha}
                onChange={cambiarCampo}
                required
              />
            </label>

            <label>
              Hora de inicio
              <input
                type="time"
                name="hora_inicio"
                value={formulario.hora_inicio}
                onChange={cambiarCampo}
                required
              />
            </label>

            <label>
              Hora de finalización
              <input
                type="time"
                name="hora_fin"
                value={formulario.hora_fin}
                onChange={cambiarCampo}
                required
              />
            </label>

            <label>
              Cupo máximo
              <input
                type="number"
                name="cupo_maximo"
                value={formulario.cupo_maximo}
                onChange={cambiarCampo}
                min="1"
                required
              />
            </label>

            <button
              type="submit"
              className="primary-button"
              disabled={guardando}
            >
              {guardando ? 'Registrando...' : 'Registrar sesión'}
            </button>
          </form>

          {mensaje && <p className="auth-message">{mensaje}</p>}
        </div>
      )}
    </section>
  )
}

export { Sesiones }
