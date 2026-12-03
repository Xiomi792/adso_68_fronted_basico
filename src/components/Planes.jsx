
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiService.js'

const Planes = () => {
  const [planes, setPlanes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    const cargarPlanes = async () => {
      const resultado = await apiRequest('/api/planes')

      if (resultado.ok) {
        const lista = Array.isArray(resultado.data)
          ? resultado.data
          : resultado.data?.planes || []

        setPlanes(lista)
      } else {
        setMensaje(resultado.message || 'No fue posible cargar los planes')
      }

      setCargando(false)
    }

    cargarPlanes()
  }, [])

  const formatoPrecio = (precio) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(Number(precio))
  }

  if (cargando) {
    return <p>Cargando planes...</p>
  }

  if (mensaje) {
    return <p className="module-message">{mensaje}</p>
  }

  return (
    <section className="planes-container">
      <div className="planes-heading">
        <h2>Planes y servicios</h2>
        <p>Consulta los planes disponibles en el gimnasio.</p>
      </div>

      {planes.length === 0 ? (
        <p>No hay planes activos registrados.</p>
      ) : (
        <div className="planes-grid">
          {planes.map((plan) => (
            <article className="plan-card" key={plan.id}>
              <span className="plan-status">Disponible</span>

              <h3>{plan.nombre}</h3>

              <p className="plan-description">
                {plan.descripcion}
              </p>

              <strong className="plan-price">
                {formatoPrecio(plan.precio)}
              </strong>

              <p className="plan-duration">
                Duración: {plan.duracion_dias} días
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export { Planes }
