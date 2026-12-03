
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiService.js'

const Pagos = () => {
  const [pagos, setPagos] = useState([])
  const [cuentas, setCuentas] = useState([])
  const [cuentaId, setCuentaId] = useState('')
  const [monto, setMonto] = useState('')
  const [metodoPago, setMetodoPago] = useState('efectivo')
  const [referencia, setReferencia] = useState('')
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargarInformacion = async () => {
    setCargando(true)

    const [resultadoPagos, resultadoCuentas] = await Promise.all([
      apiRequest('/api/pagos'),
      apiRequest('/api/cuentas'),
    ])

    if (resultadoPagos.ok) {
      setPagos(
        Array.isArray(resultadoPagos.data)
          ? resultadoPagos.data
          : []
      )
    } else {
      setMensaje(resultadoPagos.message || 'Error al consultar los pagos')
    }

    if (resultadoCuentas.ok) {
      setCuentas(
        Array.isArray(resultadoCuentas.data)
          ? resultadoCuentas.data
          : []
      )
    } else {
      setMensaje(resultadoCuentas.message || 'Error al consultar las cuentas de cobro')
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

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(Number(valor) || 0)
  }

  const cuentasPendientes = cuentas.filter(
    (cuenta) => ['pendiente', 'parcial'].includes(cuenta.estado)
  )

  const cuentaSeleccionada = cuentasPendientes.find(
    (cuenta) => Number(cuenta.id) === Number(cuentaId)
  )

  const registrarPago = async (e) => {
    e.preventDefault()
    setProcesando(true)
    setMensaje('')

    const resultado = await apiRequest('/api/pagos', {
      method: 'POST',
      body: JSON.stringify({
        cuenta_cobro_id: Number(cuentaId),
        monto: Number(monto),
        metodo_pago: metodoPago,
        referencia: referencia.trim(),
      }),
    })

    let mensajeResultado = resultado.message || 'No fue posible registrar el pago'

    if (resultado.ok && resultado.data) {
      mensajeResultado += ` Estado de la cuenta: ${resultado.data.estado_cuenta}. Saldo pendiente: ${formatoMoneda(resultado.data.saldo_pendiente)}.`
    }

    setMensaje(mensajeResultado)

    if (resultado.ok) {
      setCuentaId('')
      setMonto('')
      setMetodoPago('efectivo')
      setReferencia('')
      await cargarInformacion()
    }

    setProcesando(false)
  }

  if (cargando) {
    return <p>Cargando información de pagos...</p>
  }

  return (
    <section className="pagos-container">
      {mensaje && <p className="auth-message">{mensaje}</p>}

      <div className="module-placeholder">
        <h2>Registrar pago</h2>
        <p>Registra los pagos realizados por los clientes a sus cuentas de cobro.</p>

        <form className="auth-form" onSubmit={registrarPago}>
          <label>Cuenta de cobro</label>
          <select
            value={cuentaId}
            onChange={(e) => setCuentaId(e.target.value)}
            required
          >
            <option value="">Selecciona una cuenta pendiente</option>

            {cuentasPendientes.map((cuenta) => (
              <option key={cuenta.id} value={cuenta.id}>
                {cuenta.cliente} - {cuenta.concepto} - {formatoMoneda(cuenta.valor_total)} ({cuenta.estado})
              </option>
            ))}
          </select>

          {cuentasPendientes.length === 0 && (
            <p>No hay cuentas pendientes o con pagos parciales.</p>
          )}

          {cuentaSeleccionada && (
            <p className="module-role">
              Valor total de la cuenta: {formatoMoneda(cuentaSeleccionada.valor_total)}
            </p>
          )}

          <label>Monto del pago</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            placeholder="Ingresa el monto del pago"
            required
          />

          <label>Método de pago</label>
          <select
            value={metodoPago}
            onChange={(e) => setMetodoPago(e.target.value)}
            required
          >
            <option value="efectivo">Efectivo</option>
            <option value="transferencia">Transferencia</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="otro">Otro</option>
          </select>

          <label>Referencia (opcional)</label>
          <input
            type="text"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            placeholder="Número de referencia o comprobante"
            maxLength={100}
          />

          <button
            type="submit"
            className="primary-button"
            disabled={procesando || cuentasPendientes.length === 0}
          >
            {procesando ? 'Registrando...' : 'Registrar pago'}
          </button>
        </form>
      </div>

      <div className="module-placeholder">
        <h2>Pagos registrados</h2>
        <p>Consulta el historial de pagos realizados en el gimnasio.</p>

        {pagos.length === 0 ? (
          <p>No hay pagos registrados.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Concepto</th>
                  <th>Monto</th>
                  <th>Método de pago</th>
                  <th>Referencia</th>
                  <th>Fecha de pago</th>
                  <th>Estado</th>
                  <th>Registrado por</th>
                </tr>
              </thead>

              <tbody>
                {pagos.map((pago) => (
                  <tr key={pago.id}>
                    <td>{pago.cliente}</td>
                    <td>{pago.concepto}</td>
                    <td>{formatoMoneda(pago.monto)}</td>
                    <td>{pago.metodo_pago}</td>
                    <td>{pago.referencia || '—'}</td>
                    <td>{formatoFecha(pago.fecha_pago)}</td>
                    <td>{pago.estado}</td>
                    <td>{pago.registrado_por || '—'}</td>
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

export { Pagos }
