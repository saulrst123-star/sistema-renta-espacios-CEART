import React from 'react'

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const clean = dateString.split('T')[0].split(' ')[0];
  const parts = clean.split('-');
  if (parts.length !== 3) return 'Fecha inválida';
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

  return date.toLocaleDateString('es-MX', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
}

// Recibimos la prop onEliminar
export default function Solicitudes({ solicitudes = [], onEliminar }) {
  if (!solicitudes || solicitudes.length === 0) {
    return <p>Aún no hay solicitudes de renta.</p>
  }

  return (
    <div id="contenedor-solicitudes" className="grid-solicitudes">
      {solicitudes.map(s => (
        <div key={s.id_solicitud} className="card-solicitud">
          <h3>{s.nombre_espacio}</h3>
          <p className="info">Solicitante: <strong>{s.nombre_usuario}</strong></p>
          <p className="fecha">
            De: {formatDate(s.fecha_inicio)} {s.hora_inicio?.substring(0,5)} a: {formatDate(s.fecha_fin)} {s.hora_fin?.substring(0,5)}
          </p>
          <div className={`status-tag status-tag-${s.status}`}>{s.status}</div>
          
          {/* Botón de Eliminar */}
          <div style={{ marginTop: '15px' }}>
            <button 
                onClick={() => onEliminar(s.id_solicitud)}
                style={{ 
                    backgroundColor: '#c62828', 
                    color: 'white', 
                    border: 'none', 
                    padding: '8px 12px', 
                    borderRadius: '6px', 
                    cursor: 'pointer' 
                }}
            >
                Eliminar
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}