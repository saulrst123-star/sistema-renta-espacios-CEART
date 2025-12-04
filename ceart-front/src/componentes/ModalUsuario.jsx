import React, { useState, useEffect } from 'react'

export default function ModalUsuario({ abierto, onCerrar, onEnviar }) {
  const initial = {
    nombre_institucion: '',
    correo: '',
    telefono: ''
  }
  const [form, setForm] = useState(initial)

  useEffect(() => {
    if (!abierto) setForm(initial)
  }, [abierto])

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onEnviar(form)
  }

  if (!abierto) return null

  return (
    <>
      <div className="backdrop" onClick={onCerrar}></div>
      <div className="modal">
        <button className="btn-cerrar" onClick={onCerrar}>&times;</button>
        <h2>Registrar Nueva Institución</h2>
        <p>Ingresa los datos de la institución o usuario.</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div className="form-grupo">
            <label htmlFor="nombre_institucion">Nombre de la Institución:</label>
            <input 
              type="text" 
              id="nombre_institucion" 
              name="nombre_institucion" 
              value={form.nombre_institucion} 
              onChange={handleChange} 
              required 
              placeholder="Ej. Universidad Tecnológica"
            />
          </div>

          <div className="form-grupo">
            <label htmlFor="correo">Correo Electrónico:</label>
            <input 
              type="email" 
              id="correo" 
              name="correo" 
              value={form.correo} 
              onChange={handleChange} 
              required 
              placeholder="contacto@institucion.com"
            />
          </div>

          <div className="form-grupo">
            <label htmlFor="telefono">Teléfono:</label>
            <input 
              type="tel" 
              id="telefono" 
              name="telefono" 
              value={form.telefono} 
              onChange={handleChange} 
              placeholder="Ej. 444-123-4567"
            />
          </div>

          <button type="submit" className="btn-primario" style={{ marginTop: '10px' }}>
            Registrar Institución
          </button>
        </form>
      </div>
    </>
  )
}