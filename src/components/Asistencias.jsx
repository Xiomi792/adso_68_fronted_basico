
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiService.js'

const Asistencias = () => {
  const [asistencias, setAsistencias] = useState([])
  const [reservas, setReservas] = useState([])
  const [reservaId, setReservaId] = useState('')
  const [estado, setEstado] = useState('presente')
  const [observaciones, setObservaciones] = useState('')
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargarInformacion = async () => {
    setCargando(true)

    const [resultadoAsistencias, resultadoReservas] = await Promise.all([
      apiRequest('/api/asistencias'),
      apiRequest('/api/reservas'),
    ])

    if (resultadoAsistencias.ok) {
      setAsistencias(
        Array.isArray(resultadoAsistencias.data)
          ? resultadoAsistencias.data
          : []
      )
    } else {
      setMensaje(resultadoAsistencias.message || 'Error al cargar las asistencias')
    }

    if (resultadoReservas.ok) {
      setReservas(
        Array.isArray(resultadoReservas.data)
          ? resultadoReservas.data.filter(
              (reserva) => reserva.estado === 'reservada'
            )
          : []
      )
    } else {
      setMensaje(resultadoReservas.message || 'Error al cargar las reservas')
    }

    setCargando(false)
  }

  useEffect(() => {
    cargarInformacion()
  }, [])

  const formatoFecha = (fecha) => {
    if (!fecha) return ''
    const [anio, mes, dia] = String(fecha).slice(0, 10).split('-')
    return `${dia}/${mes}/${anio}`
  }

  const registrarAsistencia = async (e) => {
    e.preventDefault()
    setProcesando(true)
    setMensaje('')

    const resultado = await apiRequest('/api/asistencias', {
      method: 'POST',
      body: JSON.stringify({
        reserva_id: Number(reservaId),
        estado,
        observaciones: observaciones.trim(),
      }),
    })

    setMensaje(resultado.message || 'No fue posible registrar la asistencia')

    if (resultado.ok) {
      setReservaId('')
      setEstado('presente')
      setObservaciones('')
      await cargarInformacion()
    }

    setProcesando(false)
  }

  if (cargando) {
    return <p>Cargando información de asistencias...</p>
  }

  const reservasPendientes = reservas.filter(
    (reserva) => !asistencias.some(
      (asistencia) => Number(asistencia.reserva_id) === Number(reserva.id)
    )
  )

  return (
    <section className="asistencias-container">
      {mensaje && <p className="auth-message">{mensaje}</p>}

      <div className="module-placeholder">
        <h2>Registrar asistencia</h2>
        <p>Selecciona una reserva activa y registra la asistencia del cliente.</p>

        <form className="auth-form" onSubmit={registrarAsistencia}>
          <label>Reserva y cliente</label>
          <select
            value={reservaId}
            onChange={(e) => setReservaId(e.target.value)}
            required
          >
            <option value="">Selecciona una reserva</option>
            {reservasPendientes.map((reserva) => (
              <option key={reserva.id} value={reserva.id}>
                {reserva.cliente} - {reserva.sesion} - {formatoFecha(reserva.fecha)}
              </option>
            ))}
          </select>

          {reservasPendientes.length === 0 && (
            <p>No hay reservas pendientes de registrar asistencia.</p>
          )}

          <label>Estado de asistencia</label>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            required
          >
            <option value="presente">Presente</option>
            <option value="ausente">Ausente</option>
            <option value="justificada">Justificada</option>
          </select>

          <label>Observaciones</label>
          <textarea
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Escribe alguna observación (opcional)"
            rows="3"
          />

          <button
            type="submit"
            className="primary-button"
            disabled={procesando || reservasPendientes.length === 0}
          >
            {procesando ? 'Registrando...' : 'Registrar asistencia'}
          </button>
        </form>
      </div>

      <div className="module-placeholder">
        <h2>Historial de asistencias</h2>
        <p>Consulta las asistencias registradas de los clientes.</p>

        {asistencias.length === 0 ? (
          <p>No hay asistencias registradas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Sesión</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Observaciones</th>
                  <th>Registrado por</th>
                </tr>
              </thead>
              <tbody>
                {asistencias.map((asistencia) => (
                  <tr key={asistencia.id}>
                    <td>{asistencia.cliente}</td>
                    <td>{asistencia.sesion}</td>
                    <td>{formatoFecha(asistencia.fecha)}</td>
                    <td>{asistencia.estado}</td>
                    <td>{asistencia.observaciones || '—'}</td>
                    <td>{asistencia.registrado_por_nombre || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export { Asistencias }
