const API_URL = 'http://localhost:3000'

async function checkResponse(res) {
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    const message = errData.error || `Error HTTP: ${res.status}`
    const error = new Error(message)
    error.status = res.status
    throw error
  }
  return res.json().catch(() => ({}))
}

export async function obtenerUsuarios() {
  const res = await fetch(`${API_URL}/usuarios`)
  return checkResponse(res)
}

export async function obtenerEspacios() {
  const res = await fetch(`${API_URL}/espacios`)
  return checkResponse(res)
}

export async function obtenerSolicitudes() {
  const res = await fetch(`${API_URL}/solicitudes`)
  return checkResponse(res)
}

export async function crearSolicitud(datos) {
  const res = await fetch(`${API_URL}/solicitudes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  })
  return checkResponse(res)
}

export async function crearUsuario(datos) {
  const res = await fetch(`${API_URL}/usuarios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  })
  return checkResponse(res)
}

// NUEVA FUNCIÓN
export async function eliminarSolicitud(id) {
  const res = await fetch(`${API_URL}/solicitudes/${id}`, {
    method: 'DELETE'
  })
  return checkResponse(res)
}

export async function validarFecha(payload) {
  const res = await fetch(`${API_URL}/validar-fecha`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 409) {
    const error = new Error(data.error || "El espacio no está disponible.");
    error.disponible = false;
    throw error;
  }

  if (!res.ok) {
    const error = new Error(data.error || "Error validando disponibilidad.");
    error.disponible = false;
    throw error;
  }

  return data;
}