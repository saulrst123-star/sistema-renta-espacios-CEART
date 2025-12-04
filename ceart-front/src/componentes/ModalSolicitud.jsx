import React, { useState, useEffect } from 'react'
import { validarFecha } from "../api";

export default function ModalSolicitud({ abierto, onCerrar, onEnviar, usuarios = [], espacios = [] }) {
  const initial = {
    id_usuario: '',
    id_espacio: '',
    fecha_inicio: '',
    fecha_fin: '',
    hora_inicio: '',
    hora_fin: '',
    necesidades: '',
    presupuesto_estimado: ''
  }
  const [form, setForm] = useState(initial)

  useEffect(() => {
    if (!abierto) setForm(initial)
  }, [abierto])

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // 1️⃣ VALIDACIÓN LOCAL DE FECHAS Y HORAS
    function buildDate(fecha, hora) {
      const [y, m, d] = fecha.split("-");
      const [hh, mm] = hora.split(":");
      return new Date(y, m - 1, d, hh, mm, 0);
    }

    const inicio = buildDate(form.fecha_inicio, form.hora_inicio);
    const fin = buildDate(form.fecha_fin, form.hora_fin);

    if (fin < inicio) {
      alert("⚠ La fecha/hora de fin debe ser posterior a la fecha/hora de inicio.");
      return;
    }

    // Calcular duración en milisegundos
    const duracionMs = fin - inicio;
    const unaHoraMs = 1000 * 60 * 60;

    // VALIDACIÓN NUEVA: Mínimo 1 hora
    if (duracionMs < unaHoraMs) {
        alert("⚠ La duración mínima de renta es de 1 hora.");
        return;
    }

    if (form.fecha_inicio === form.fecha_fin) {
      if (form.hora_inicio >= form.hora_fin) {
        alert("⚠ La hora de inicio debe ser menor que la hora de fin.");
        return;
      }
    }

    // 2️⃣ Construir payload
    const payload = {
      ...form,
      id_usuario: parseInt(form.id_usuario, 10),
      id_espacio: parseInt(form.id_espacio, 10),
      presupuesto_estimado: form.presupuesto_estimado
        ? parseFloat(form.presupuesto_estimado)
        : null
    };

    try {
      // 3️⃣ Validación con backend
      const valid = await validarFecha({
        id_espacio: payload.id_espacio,
        fecha_inicio: payload.fecha_inicio,
        fecha_fin: payload.fecha_fin,
        hora_inicio: payload.hora_inicio,
        hora_fin: payload.hora_fin
      });

      if (!valid.disponible) {
        alert("⚠ El espacio no está disponible en esas fechas.");
        return;
      }

      // 4️⃣ Si todo OK → enviar
      await onEnviar(payload);

    } catch (err) {
      console.error(err);
      if (err.disponible === false) {
        alert("⚠ El espacio NO está disponible.\nMotivo: " + err.message);
        return;
      }
      alert("Error al validar disponibilidad: " + err.message);
    }
  }

  if (!abierto) return null

  return (
    <>
      <div id="backdrop" className="backdrop" onClick={onCerrar}></div>
      <div id="modal-solicitud" className="modal">
        <button className="btn-cerrar" onClick={onCerrar}>&times;</button>
        <h2>Crear Solicitud de Renta</h2>
        <p>Por favor, completa los siguientes datos.</p>

        <form id="form-solicitud" onSubmit={handleSubmit}>
          <div className="form-grupo">
            <label htmlFor="id_usuario">Institución Solicitante:</label>
            <select id="id_usuario" name="id_usuario" value={form.id_usuario} onChange={handleChange} required>
              <option value="">Selecciona una institución</option>
              {usuarios.map(u => (
                <option key={u.id_usuario} value={u.id_usuario}>{u.nombre_institucion}</option>
              ))}
            </select>
          </div>

          <div className="form-grupo">
            <label htmlFor="id_espacio">Espacio a Rentar:</label>
            <select id="id_espacio" name="id_espacio" value={form.id_espacio} onChange={handleChange} required>
              <option value="">Selecciona un espacio</option>
              {espacios.map(e => (
                <option key={e.id_espacio} value={e.id_espacio}>
                  {e.nombre} (${Number(e.precio_por_hora).toFixed(2)}/hr)
                </option>
              ))}
            </select>
          </div>

          <div className="form-grupo-doble">
            <div className="form-grupo">
              <label htmlFor="fecha_inicio">Fecha Inicio:</label>
              <input type="date" id="fecha_inicio" name="fecha_inicio" value={form.fecha_inicio} onChange={handleChange} required />
            </div>
            <div className="form-grupo">
              <label htmlFor="fecha_fin">Fecha Fin:</label>
              <input type="date" id="fecha_fin" name="fecha_fin" value={form.fecha_fin} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-grupo-doble">
            <div className="form-grupo">
              <label htmlFor="hora_inicio">Hora Inicio:</label>
              <input type="time" id="hora_inicio" name="hora_inicio" value={form.hora_inicio} onChange={handleChange} required />
            </div>
            <div className="form-grupo">
              <label htmlFor="hora_fin">Hora Fin:</label>
              <input type="time" id="hora_fin" name="hora_fin" value={form.hora_fin} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-grupo">
            <label htmlFor="necesidades">Necesidades Especiales:</label>
            <textarea id="necesidades" name="necesidades" rows="3" value={form.necesidades} onChange={handleChange}></textarea>
          </div>

          <div className="form-grupo">
            <label htmlFor="presupuesto_estimado">Presupuesto (opcional):</label>
            <input type="number" id="presupuesto_estimado" name="presupuesto_estimado" step="0.01" value={form.presupuesto_estimado} onChange={handleChange} />
          </div>

          <button type="submit" className="btn-primario">Enviar Solicitud</button>
        </form>
      </div>
    </>
  )
}