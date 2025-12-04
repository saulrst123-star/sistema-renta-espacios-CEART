import React from 'react'

export default function Espacios({ espacios }) {
  if (!espacios || espacios.length === 0) {
    return <p>No hay espacios para mostrar.</p>
  }

  return (
    <div id="contenedor-espacios" className="grid-espacios">
      {espacios.map(e => (
        <div key={e.id_espacio} className="card">
          <h2>{e.nombre}</h2>
          <p>{e.descripcion}</p>
          <span className="card-info">Capacidad: {e.capacidad} personas</span>
          <span className="card-info">Precio: ${Number(e.precio_por_hora).toFixed(2)} / hora</span>
        </div>
      ))}
    </div>
  )
}
