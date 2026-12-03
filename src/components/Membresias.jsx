

import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiService.js'

const Membresias = ({ usuarioActual }) => {
  const rol = usuarioActual?.rol?.toLowerCase()
  const esAdministrador = rol === 'administrador'

  const [membresias, setMembresias] = useState([])
  const [clientes, setClientes] = useState([])
  const [planes, setPlanes] = useState([])

  const [usuarioId, setUsuarioId] = useState('')
  const [planId, setPlanId] = useState('')
  const [fechaInicio, setFechaInicio] = useState('')

  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargarInformacion = async () => {
    setCargando(true)

    const [resultadoMembresias, resultadoClientes, resultadoPlanes] =
      await Promise.all([
        apiRequest('/api/membresias'),
        apiRequest('/api/clientes'),
        apiRequest('/api/planes'),
      ])

    if (resultadoMembresias.ok) {
      setMembresias(
        Array.isArray(resultadoMembresias.data)
          ? resultadoMembresias.data
          : []
      )
    }

    if (resultadoClientes.ok) {
      setClientes(
        Array.isArray(resultadoClientes.data)
          ? resultadoClientes.data
          : []
      )
    }

    if (resultadoPlanes.ok) {
      const lista = Array.isArray(resultadoPlanes.data)
        ? resultadoPlanes.data
        : []

      setPlanes(lista.filter((plan) => plan.estado === 'activo'))
    }

    if (!resultadoMembresias.ok) {
      setMensaje(resultadoMembresias.message || 'Error al cargar las membresías')
    } else if (!resultadoClientes.ok) {
      setMensaje(resultadoClientes.message || 'Error al cargar los clientes')
    } else if (!resultadoPlanes.ok) {
      setMensaje(resultadoPlanes.message || 'Error al cargar los planes')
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

  const registrarMembresia = async (e) => {
    e.preventDefault()
    setProcesando(true)
    setMensaje('')

    const resultado = await apiRequest('/api/membresias', {
      method: 'POST',
      body: JSON.stringify({
        usuario_id: Number(usuarioId),
        plan_id: Number(planId),
        fecha_inicio: fechaInicio,
      }),
    })

    setMensaje(resultado.message || 'No fue posible registrar la membresía')

    if (resultado.ok) {
      setUsuarioId('')
      setPlanId('')
      setFechaInicio('')
      await cargarInformacion()
    }

    setProcesando(false)
  }

  if (cargando) {
    return <p>Cargando información de membresías...</p>
  }

  return (
    <section className="membresias-container">
      {mensaje && <p className="auth-message">{mensaje}</p>}

      {esAdministrador && (
        <div className="module-placeholder">
          <h2>Registrar membresía</h2>
          <p>Asigna un plan a uno de los clientes registrados.</p>

          <form className="auth-form" onSubmit={registrarMembresia}>
            <label>Cliente</label>
            <select
              value={usuarioId}
              onChange={(e) => setUsuarioId(e.target.value)}
              required
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nombre} - {cliente.correo}
                </option>
              ))}
            </select>

            <label>Plan</label>
            <select
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              required
            >
              <option value="">Selecciona un plan</option>
              {planes.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.nombre} - ${Number(plan.precio).toLocaleString('es-CO')}
                </option>
              ))}
            </select>

            <label>Fecha de inicio</label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              required
            />

            <button
              type="submit"
              className="primary-button"
              disabled={procesando || clientes.length === 0 || planes.length === 0}
            >
              {procesando ? 'Registrando...' : 'Registrar membresía'}
            </button>
          </form>
        </div>
      )}

      <div className="module-placeholder">
        <h2>Membresías registradas</h2>
        <p>Consulta las membresías asignadas a los clientes.</p>

        {membresias.length === 0 ? (
          <p>No hay membresías registradas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Plan</th>
                  <th>Fecha inicio</th>
                  <th>Fecha fin</th>
                  <th>Precio</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {membresias.map((membresia) => (
                  <tr key={membresia.id}>
                    <td>{membresia.cliente}</td>
                    <td>{membresia.plan}</td>
                    <td>{formatoFecha(membresia.fecha_inicio)}</td>
                    <td>{formatoFecha(membresia.fecha_fin)}</td>
                    <td>
                      ${Number(membresia.precio_contratado).toLocaleString('es-CO')}
                    </td>
                    <td>{membresia.estado}</td>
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

export { Membresias }
