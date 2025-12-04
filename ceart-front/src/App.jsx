import React, { useEffect, useState } from 'react'
import { obtenerEspacios, obtenerSolicitudes, obtenerUsuarios, crearSolicitud, crearUsuario, eliminarSolicitud } from './api'
import Espacios from './componentes/Espacios'
import Solicitudes from './componentes/Solicitudes'
import ModalSolicitud from './componentes/ModalSolicitud'
import ModalUsuario from './componentes/ModalUsuario'

export default function App() {
  const [espacios, setEspacios] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [usuarios, setUsuarios] = useState([])
  
  const [modalSolicitudOpen, setModalSolicitudOpen] = useState(false)
  const [modalUsuarioOpen, setModalUsuarioOpen] = useState(false)
  
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    cargarDatos()
  }, [])

  async function cargarDatos() {
    setLoading(true)
    try {
      const [esp, sol, usu] = await Promise.all([
        obtenerEspacios(),
        obtenerSolicitudes(),
        obtenerUsuarios()
      ])
      setEspacios(esp)
      setSolicitudes(sol)
      setUsuarios(usu)
    } catch (e) {
      console.error('Error cargando datos:', e)
    } finally {
      setLoading(false)
    }
  }

  async function handleCrearSolicitud(datosForm) {
    try {
      await crearSolicitud(datosForm)
      setModalSolicitudOpen(false)
      await cargarDatos()
      alert('¡Solicitud creada y aprobada automáticamente!')
    } catch (e) {
      console.error(e)
      alert('Error al crear la solicitud: ' + (e.message || e))
    }
  }

  async function handleCrearUsuario(datosForm) {
    try {
      await crearUsuario(datosForm)
      setModalUsuarioOpen(false)
      await cargarDatos()
      alert('¡Institución registrada con éxito!')
    } catch (e) {
      console.error(e)
      alert('Error al registrar institución: ' + (e.message || e))
    }
  }

  // NUEVA FUNCIÓN PARA ELIMINAR
  async function handleEliminarSolicitud(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta solicitud?')) return;
    
    try {
      await eliminarSolicitud(id)
      await cargarDatos()
      alert('Solicitud eliminada correctamente.')
    } catch (e) {
      console.error(e)
      alert('Error al eliminar: ' + (e.message || e))
    }
  }

  return (
    <main id="main-container">
      <h1>Sistema de Renta de Espacios</h1>
      <p>Espacios disponibles cargados desde tu API en Node.js:</p>

      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginBottom: '20px' }}>
        <button className="btn-primario" onClick={() => setModalSolicitudOpen(true)}>
          Crear Nueva Solicitud
        </button>
        
        <button className="btn-primario" style={{ backgroundColor: '#444' }} onClick={() => setModalUsuarioOpen(true)}>
          Registrar Institución
        </button>
      </div>

      {loading ? <p>Cargando...</p> : <Espacios espacios={espacios} />}

      <hr style={{ marginTop: 40, borderColor: '#ddd' }} />
      <h2>Solicitudes de Renta Existentes</h2>
      {loading ? <p>Cargando...</p> : (
        // Se pasa la nueva función al componente
        <Solicitudes solicitudes={solicitudes} onEliminar={handleEliminarSolicitud} />
      )}

      <ModalSolicitud
        abierto={modalSolicitudOpen}
        onCerrar={() => setModalSolicitudOpen(false)}
        onEnviar={handleCrearSolicitud}
        usuarios={usuarios}
        espacios={espacios}
      />

      <ModalUsuario
        abierto={modalUsuarioOpen}
        onCerrar={() => setModalUsuarioOpen(false)}
        onEnviar={handleCrearUsuario}
      />
    </main>
  )
}