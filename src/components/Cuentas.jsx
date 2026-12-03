
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiService.js'

const Cuentas = () => {
  const [cuentas, setCuentas] = useState([])
  const [membresias, setMembresias] = useState([])
  const [membresiaId, setMembresiaId] = useState('')
  const [periodo, setPeriodo] = useState('')
  const [fechaEmision, setFechaEmision] = useState('')
  const [fechaVencimiento, setFechaVencimiento] = useState('')
  const [concepto, setConcepto] = useState('')
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargarInformacion = async () => {
    setCargando(true)

    const [resultadoCuentas, resultadoMembresias] = await Promise.all([
      apiRequest('/api/cuentas'),
      apiRequest('/api/membresias'),
    ])

    if (resultadoCuentas.ok) {
      setCuentas(
        Array.isArray(resultadoCuentas.data)
          ? resultadoCuentas.data
          : []
      )
    } else {
      setMensaje(resultadoCuentas.message || 'Error al consultar las cuentas')
    }

    if (resultadoMembresias.ok) {
      setMembresias(
        Array.isArray(resultadoMembresias.data)
          ? resultadoMembresias.data
          : []
      )
    } else {
      setMensaje(resultadoMembresias.message || 'Error al consultar las membresías')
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

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(Number(valor) || 0)
  }

  const generarCuenta = async (e) => {
    e.preventDefault()
    setProcesando(true)
    setMensaje('')

    const resultado = await apiRequest('/api/cuentas', {
      method: 'POST',
      body: JSON.stringify({
        membresia_id: Number(membresiaId),
        periodo,
        fecha_emision: fechaEmision,
        fecha_vencimiento: fechaVencimiento,
        concepto: concepto.trim(),
      }),
    })

    setMensaje(resultado.message || 'No fue posible generar la cuenta de cobro')

    if (resultado.ok) {
      setMembresiaId('')
      setPeriodo('')
      setFechaEmision('')
      setFechaVencimiento('')
      setConcepto('')
      await cargarInformacion()
    }

    setProcesando(false)
  }

  if (cargando) {
    return <p>Cargando información de cuentas de cobro...</p>
  }

  return (
    <section className="cuentas-container">
      {mensaje && <p className="auth-message">{mensaje}</p>}

      <div className="module-placeholder">
        <h2>Generar cuenta de cobro</h2>
        <p>Registra una cuenta asociada a una membresía existente.</p>

        <form className="auth-form" onSubmit={generarCuenta}>
          <label>Membresía y cliente</label>
          <select
            value={membresiaId}
            onChange={(e) => setMembresiaId(e.target.value)}
            required
          >
            <option value="">Selecciona una membresía</option>
            {membresias.map((membresia) => (
              <option key={membresia.id} value={membresia.id}>
                {membresia.cliente} - {membresia.plan} - {membresia.estado}
              </option>
            ))}
          </select>

          {membresias.length === 0 && (
            <p>No hay membresías registradas para generar cuentas.</p>
          )}

          <label>Periodo de cobro</label>
          <input
            type="date"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            required
          />

          <label>Fecha de emisión</label>
          <input
            type="date"
            value={fechaEmision}
            onChange={(e) => setFechaEmision(e.target.value)}
            required
          />

          <label>Fecha de vencimiento</label>
          <input
            type="date"
            value={fechaVencimiento}
            onChange={(e) => setFechaVencimiento(e.target.value)}
            min={fechaEmision || undefined}
            required
          />

          <label>Concepto</label>
          <textarea
            value={concepto}
            onChange={(e) => setConcepto(e.target.value)}
            placeholder="Describe el concepto de la cuenta de cobro"
            maxLength={150}
            rows="3"
            required
          />

          <button
            type="submit"
            className="primary-button"
            disabled={procesando || membresias.length === 0}
          >
            {procesando ? 'Generando...' : 'Generar cuenta de cobro'}
          </button>
        </form>

        <p className="module-role">
          El valor se obtiene automáticamente del precio contratado en la membresía.
          El periodo debe comenzar el día 01 del mes.
        </p>
      </div>

      <div className="module-placeholder">
        <h2>Cuentas de cobro registradas</h2>
        <p>Consulta las cuentas generadas para los clientes del gimnasio.</p>

        {cuentas.length === 0 ? (
          <p>No hay cuentas de cobro registradas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Plan</th>
                  <th>Periodo</th>
                  <th>Emisión</th>
                  <th>Vencimiento</th>
                  <th>Concepto</th>
                  <th>Valor</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {cuentas.map((cuenta) => (
                  <tr key={cuenta.id}>
                    <td>{cuenta.cliente}</td>
                    <td>{cuenta.plan}</td>
                    <td>{formatoFecha(cuenta.periodo)}</td>
                    <td>{formatoFecha(cuenta.fecha_emision)}</td>
                    <td>{formatoFecha(cuenta.fecha_vencimiento)}</td>
                    <td>{cuenta.concepto}</td>
                    <td>{formatoMoneda(cuenta.valor_total)}</td>
                    <td>{cuenta.estado}</td>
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

export { Cuentas }
