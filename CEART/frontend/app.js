// Espera a que todo el HTML esté cargado antes de ejecutar el script
document.addEventListener('DOMContentLoaded', () => {

    // --- Selectores de Elementos ---
    const contenedorEspacios = document.getElementById('contenedor-espacios');
    const contenedorSolicitudes = document.getElementById('contenedor-solicitudes'); 
    const mainContainer = document.getElementById('main-container');
    
    // Selectores del Modal y Formulario
    const btnAbrirModal = document.getElementById('btnAbrirModal');
    const btnCerrarModal = document.getElementById('btnCerrarModal');
    const modal = document.getElementById('modal-solicitud');
    const backdrop = document.getElementById('backdrop');
    const formSolicitud = document.getElementById('form-solicitud');
    
    // Selectores de los campos SELECT
    const selectUsuario = document.getElementById('id_usuario');
    const selectEspacio = document.getElementById('id_espacio');

    // URL de la API (Asumiendo que el contenedor está en localhost:3000)
    const API_URL = 'http://localhost:3000'; 

    // --- Lógica de Utilidades ---

    function abrirModal() {
        modal.classList.remove('oculto');
        backdrop.classList.remove('oculto');
        mainContainer.classList.add('blur-fondo'); 
    }

    function cerrarModal() {
        modal.classList.add('oculto');
        backdrop.classList.add('oculto');
        mainContainer.classList.remove('blur-fondo');
        formSolicitud.reset(); // Limpia el formulario al cerrar
    }

    // --- Lógica para Cargar Datos Maestros (Selects) ---

    async function cargarUsuariosParaSelect() {
        try {
            const response = await fetch(`${API_URL}/usuarios`);
            const usuarios = await response.json();

            selectUsuario.innerHTML = '<option value="" disabled selected>Selecciona una institución</option>';

            usuarios.forEach(usuario => {
                const option = document.createElement('option');
                option.value = usuario.id_usuario; 
                option.textContent = usuario.nombre_institucion; 
                selectUsuario.appendChild(option);
            });
        } catch (error) {
            console.error('Error al cargar usuarios:', error);
            selectUsuario.innerHTML = '<option value="">Error al cargar</option>';
        }
    }

    async function cargarEspacios() {
        try {
            const response = await fetch(`${API_URL}/espacios`);
            if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
            const espacios = await response.json();
            
            mostrarEspacios(espacios); 

            selectEspacio.innerHTML = '<option value="" disabled selected>Selecciona un espacio</option>';
            espacios.forEach(espacio => {
                const option = document.createElement('option');
                option.value = espacio.id_espacio;
                option.textContent = `${espacio.nombre} ($${Number(espacio.precio_por_hora).toFixed(2)}/hr)`;
                selectEspacio.appendChild(option);
            });

        } catch (error) {
            console.error('Error al cargar los espacios:', error);
            contenedorEspacios.innerHTML = '<p class="error">No se pudieron cargar los espacios. Asegúrate de que la API esté corriendo en localhost:3000.</p>';
        }
    }

    function mostrarEspacios(espacios) {
        contenedorEspacios.innerHTML = '';

        if (espacios.length === 0) {
            contenedorEspacios.innerHTML = '<p>No hay espacios para mostrar.</p>';
            return;
        }

        espacios.forEach(espacio => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'card';
            tarjeta.innerHTML = `
                <h2>${espacio.nombre}</h2>
                <p>${espacio.descripcion}</p>
                <span class="card-info">Capacidad: ${espacio.capacidad} personas</span>
                <span class="card-info">Precio: $${Number(espacio.precio_por_hora).toFixed(2)} / hora</span>
            `;
            contenedorEspacios.appendChild(tarjeta);
        });
    }


    // --- Lógica para Solicitudes de Renta ---
    
    async function cargarSolicitudes() {
        try {
            const response = await fetch(`${API_URL}/solicitudes`);
            if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
            const solicitudes = await response.json();
            
            mostrarSolicitudes(solicitudes);
        } catch (error) {
            console.error('Error al cargar las solicitudes:', error);
            contenedorSolicitudes.innerHTML = '<p class="error">No se pudieron cargar las solicitudes.</p>';
        }
    }
    
    function mostrarSolicitudes(solicitudes) {
        contenedorSolicitudes.innerHTML = '';

        if (solicitudes.length === 0) {
            contenedorSolicitudes.innerHTML = '<p>Aún no hay solicitudes de renta.</p>';
            return;
        }

        solicitudes.forEach(solicitud => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'card-solicitud';
            
            // Función CORREGIDA Y ROBUSTA para formatear la fecha (SOLUCIONA INVALID DATE)
            const fDate = (dateString) => {
                if (!dateString) return 'N/A';
                try {
                    // Crea un objeto Date robusto. Si falla, intenta forzar con 'T00:00:00'.
                    let date = new Date(dateString);
                    if (isNaN(date.getTime())) {
                        date = new Date(dateString + 'T00:00:00');
                    }
                    
                    if (isNaN(date.getTime())) {
                        return 'Fecha Inválida';
                    }
                    
                    // Formatear la fecha para el usuario
                    return date.toLocaleDateString('es-MX', { 
                        day: 'numeric', month: 'short', year: 'numeric' 
                    });

                } catch (e) {
                    // Si hay un error inesperado
                    return 'Fecha Inválida';
                }
            };

            tarjeta.innerHTML = `
                <h3>${solicitud.nombre_espacio}</h3>
                <p class="info">Solicitante: <strong>${solicitud.nombre_usuario}</strong></p>
                <p class="fecha">
                    De: ${fDate(solicitud.fecha_inicio)} ${solicitud.hora_inicio.substring(0, 5)} 
                    a: ${fDate(solicitud.fecha_fin)} ${solicitud.hora_fin.substring(0, 5)}
                </p>
                <div class="status-tag status-tag-${solicitud.status}">${solicitud.status}</div>
                <div class="btn-status-group" data-id="${solicitud.id_solicitud}" style="margin-top: 15px;">
                    <button class="btn-aprobar" data-status="Aprobada">Aprobar</button>
                    <button class="btn-rechazar" data-status="Rechazada">Rechazar</button>
                </div>
            `;
            contenedorSolicitudes.appendChild(tarjeta);
        });
        
        document.querySelectorAll('.btn-status-group').forEach(group => {
            group.addEventListener('click', manejarCambioStatus);
        });
    }

    async function manejarEnvioSolicitud(event) {
        event.preventDefault(); 

        const formData = new FormData(formSolicitud);
        const datos = Object.fromEntries(formData.entries());

        datos.id_usuario = parseInt(datos.id_usuario);
        datos.id_espacio = parseInt(datos.id_espacio);
        datos.presupuesto_estimado = datos.presupuesto_estimado ? parseFloat(datos.presupuesto_estimado) : null;
        
        try {
            const response = await fetch(`${API_URL}/solicitudes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos), 
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Error HTTP: ${response.status}`);
            }

            alert('¡Solicitud creada con éxito!');
            
            formSolicitud.reset();
            cerrarModal(); 
            cargarSolicitudes(); 

        } catch (error) {
            console.error('Error al crear la solicitud:', error);
            alert(`Error al crear la solicitud: ${error.message}`);
        }
    }

    async function manejarCambioStatus(event) {
        const target = event.target;
        if (target.tagName !== 'BUTTON') return; 

        const id_solicitud = target.closest('.btn-status-group').dataset.id;
        const nuevoStatus = target.dataset.status;

        if (!confirm(`¿Estás seguro de cambiar el estado de la solicitud ${id_solicitud} a "${nuevoStatus}"?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/solicitudes/${id_solicitud}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: nuevoStatus }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                // Manejo del error 409 (Conflicto)
                if (response.status === 409) {
                    throw new Error(errorData.error || 'Conflicto de horario. El espacio ya está reservado.');
                }
                throw new Error(errorData.error || `Error HTTP: ${response.status}`);
            }

            alert(`Status de solicitud ${id_solicitud} actualizado a ${nuevoStatus}.`);
            cargarSolicitudes(); 
        } catch (error) {
            console.error('Error al actualizar el status:', error);
            alert(`Error al actualizar el status: ${error.message}`);
        }
    }


    // --- Event Listeners ---
    btnAbrirModal.addEventListener('click', abrirModal);
    btnCerrarModal.addEventListener('click', cerrarModal);
    backdrop.addEventListener('click', cerrarModal); 
    formSolicitud.addEventListener('submit', manejarEnvioSolicitud);

    // --- Carga Inicial ---
    cargarUsuariosParaSelect();
    cargarEspacios();
    cargarSolicitudes(); 
});