
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiService.js'

const Reservas = ({ usuarioActual }) => {
  const [sesiones, setSesiones] = useState([])
  const [reservas, setReservas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [procesando, setProcesando] = useState(false)

  const rol = usuarioActual?.rol?.toLowerCase()
  const esCliente = rol === 'cliente'

  const cargarInformacion = async () => {
    setCargando(true)
    setMensaje('')

    const resultadoReservas = await apiRequest('/api/reservas')

    if (resultadoReservas.ok) {
      const lista = Array.isArray(resultadoReservas.data)
        ? resultadoReservas.data
        : []

      setReservas(lista)
    } else {
      setMensaje(resultadoReservas.message || 'Error al consultar las reservas')
    }

    if (esCliente) {
      const resultadoSesiones = await apiRequest('/api/sesiones')

      if (resultadoSesiones.ok) {
        const listaSesiones = Array.isArray(resultadoSesiones.data)
          ? resultadoSesiones.data
          : []

        setSesiones(listaSesiones)
      } else {
        setMensaje(resultadoSesiones.message || 'Error al consultar las sesiones')
      }
    }

    setCargando(false)
  }

  useEffect(() => {
    cargarInformacion()
  }, [])

  const formatoFecha = (fecha) => {
    if (!fecha) return ''

    const fechaLocal = String(fecha).slice(0, 10)
    const [anio, mes, dia] = fechaLocal.split('-')

    return `${dia}/${mes}/${anio}`
  }

  const reservarSesion = async (sesionId) => {
    setProcesando(true)
    setMensaje('')

    const resultado = await apiRequest('/api/reservas', {
      method: 'POST',
      body: JSON.stringify({
        sesion_id: sesionId,
      }),
    })

    setMensaje(resultado.message || 'No fue posible registrar la reserva')

    if (resultado.ok) {
      await cargarInformacion()
    }

    setProcesando(false)
  }

  const cancelarReserva = async (reservaId) => {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas cancelar esta reserva?'
    )

    if (!confirmar) return

    setProcesando(true)
    setMensaje('')

    const resultado = await apiRequest(`/api/reservas/${reservaId}`, {
      method: 'DELETE',
    })

    setMensaje(resultado.message || 'No fue posible cancelar la reserva')

    if (resultado.ok) {
      await cargarInformacion()
    }

    setProcesando(false)
  }

  const reservasActivas = reservas
    .filter((reserva) => reserva.estado === 'reservada')
    .map((reserva) => Number(reserva.sesion_id))

  if (cargando) {
    return <p>Cargando información de reservas...</p>
  }

  return (
    <section className="reservas-container">

      {mensaje && (
        <p className="auth-message">{mensaje}</p>
      )}

      {esCliente && (
        <div className="module-placeholder">
          <h2>Sesiones disponibles</h2>
          <p>Selecciona una sesión para realizar tu reserva.</p>

          {sesiones.length === 0 ? (
            <p>No hay sesiones registradas.</p>
          ) : (
            <div className="reservas-grid">
              {sesiones
                .filter((sesion) => sesion.estado === 'programada')
                .map((sesion) => {
                  const yaReservada = reservasActivas.includes(
                    Number(sesion.id)
                  )

                  return (
                    <article className="plan-card" key={sesion.id}>
                      <span className="plan-status">
                        {sesion.estado}
                      </span>

                      <h3>{sesion.nombre}</h3>

                      <p>{sesion.descripcion}</p>

                      <p>
                        <strong>Entrenador:</strong> {sesion.entrenador}
                      </p>

                      <p>
                        <strong>Tipo:</strong> {sesion.tipo}
                      </p>

                      <p>
                        <strong>Fecha:</strong> {formatoFecha(sesion.fecha)}
                      </p>

                      <p>
                        <strong>Horario:</strong>{' '}
                        {String(sesion.hora_inicio).slice(0, 5)}
                        {' - '}
                        {String(sesion.hora_fin).slice(0, 5)}
                      </p>

                      <p>
                        <strong>Cupo máximo:</strong> {sesion.cupo_maximo}
                      </p>

                      <button
                        type="button"
                        className="primary-button"
                        disabled={yaReservada || procesando}
                        onClick={() => reservarSesion(Number(sesion.id))}
                      >
                        {yaReservada
                          ? 'Ya tienes una reserva'
                          : 'Reservar sesión'}
                      </button>
                    </article>
                  )
                })}
            </div>
          )}
        </div>
      )}

      <div className="module-placeholder">
        <h2>{esCliente ? 'Mis reservas' : 'Reservas registradas'}</h2>

        <p>
          {esCliente
            ? 'Consulta y administra tus reservas.'
            : 'Consulta las reservas realizadas por los clientes.'}
        </p>

        {reservas.length === 0 ? (
          <p>No hay reservas registradas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sesión</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Horario</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>

              <tbody>
                {reservas.map((reserva) => (
                  <tr key={reserva.id}>
                    <td>{reserva.sesion}</td>
                    <td>{reserva.cliente}</td>
                    <td>{formatoFecha(reserva.fecha)}</td>
                    <td>
                      {String(reserva.hora_inicio).slice(0, 5)}
                      {' - '}
                      {String(reserva.hora_fin).slice(0, 5)}
                    </td>
                    <td>{reserva.estado}</td>
                    <td>
                      {reserva.estado === 'reservada' && (
                        <button
                          type="button"
                          className="secondary-button"
                          disabled={procesando}
                          onClick={() => cancelarReserva(reserva.id)}
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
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

export { Reservas }
