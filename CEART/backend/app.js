const express = require('express');
const pool = require('./db');
const cors = require('cors');
const client = require('prom-client');

const app = express();
const PORT = 3000;

// --- CONFIGURACIÓN DE PROMETHEUS ---
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics();

const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_ms',
  help: 'Duracion de peticiones HTTP en ms',
  labelNames: ['method', 'route', 'code'],
  buckets: [50, 100, 200, 300, 400, 500, 1000]
});

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    httpRequestDurationMicroseconds
      .labels(req.method, req.route ? req.route.path : req.path, res.statusCode)
      .observe(duration);
  });
  next();
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

app.use(cors());
app.use(express.json());


// --- RUTAS DE LA API ---

app.get('/', (req, res) => {
    res.json({ message: 'API REST para Renta de Espacios del CEART. ¡Conectado!' });
});

// 1. Rutas para USUARIOS
app.get('/usuarios', async (req, res) => {
    try {
        const result = await pool.query('SELECT id_usuario, nombre_institucion FROM usuarios');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
});

app.post('/usuarios', async (req, res) => {
    const { nombre_institucion, correo, telefono } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO usuarios (nombre_institucion, correo, telefono) VALUES ($1, $2, $3) RETURNING *',
            [nombre_institucion, correo, telefono]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Error al crear usuario' });
    }
});


// 2. Rutas para ESPACIOS
app.get('/espacios', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM espacios');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener espacios' });
    }
});


// 3. Rutas para SOLICITUDES DE RENTA
app.get('/solicitudes', async (req, res) => {
    try {
        const query = `
            SELECT 
                s.*, 
                u.nombre_institucion as nombre_usuario, 
                e.nombre as nombre_espacio
            FROM solicitudes_renta s
            JOIN usuarios u ON s.id_usuario = u.id_usuario
            JOIN espacios e ON s.id_espacio = e.id_espacio
            ORDER BY s.fecha_registro DESC;
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener solicitudes' });
    }
});

app.post('/solicitudes', async (req, res) => {
    const { id_usuario, id_espacio, fecha_inicio, fecha_fin, hora_inicio, hora_fin, necesidades, presupuesto_estimado } = req.body;
    
    // VALIDACIÓN BACKEND: Mínimo 1 hora
    const inicio = new Date(`${fecha_inicio}T${hora_inicio}`);
    const fin = new Date(`${fecha_fin}T${hora_fin}`);
    const diffMs = fin - inicio;
    const diffHrs = diffMs / (1000 * 60 * 60);

    if (diffHrs < 1) {
         return res.status(400).json({ error: 'La duración mínima de la renta debe ser de 1 hora.' });
    }

    try {
        const result = await pool.query(
            `INSERT INTO solicitudes_renta 
                (id_usuario, id_espacio, fecha_inicio, fecha_fin, hora_inicio, hora_fin, necesidades, presupuesto_estimado, status) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Aprobada') 
             RETURNING *`,
            [id_usuario, id_espacio, fecha_inicio, fecha_fin, hora_inicio, hora_fin, necesidades, presupuesto_estimado]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Error al crear la solicitud' });
    }
});

app.post('/validar-fecha', async (req, res) => {
    const { id_espacio, fecha_inicio, fecha_fin, hora_inicio, hora_fin } = req.body;

    if (!id_espacio || !fecha_inicio || !fecha_fin || !hora_inicio || !hora_fin) {
        return res.status(400).json({
            error: "Faltan parámetros obligatorios."
        });
    }

    // VALIDACIÓN BACKEND: Mínimo 1 hora en la validación también
    const inicio = new Date(`${fecha_inicio}T${hora_inicio}`);
    const fin = new Date(`${fecha_fin}T${hora_fin}`);
    const diffMs = fin - inicio;
    const diffHrs = diffMs / (1000 * 60 * 60);

    if (diffHrs < 1) {
         return res.status(400).json({ error: 'La duración mínima debe ser de 1 hora.' });
    }

    try {
        const conflictoQuery = `
            SELECT id_solicitud
            FROM solicitudes_renta
            WHERE 
                id_espacio = $1
                AND status = 'Aprobada'
                AND (fecha_inicio::timestamp + hora_inicio) < ($2::timestamp + $3::time)
                AND (fecha_fin::timestamp + hora_fin) > ($4::timestamp + $5::time)
        `;

        const params = [id_espacio, fecha_fin, hora_fin, fecha_inicio, hora_inicio];
        const result = await pool.query(conflictoQuery, params);

        if (result.rowCount > 0) {
            return res.status(409).json({
                disponible: false,
                error: "El espacio NO está disponible.",
                conflicto_con_solicitud: result.rows[0].id_solicitud
            });
        }

        return res.json({
            disponible: true,
            mensaje: "El espacio está disponible para ese horario."
        });

    } catch (err) {
        console.error("Error en validación:", err);
        return res.status(500).json({
            error: "Error interno del servidor al validar fechas."
        });
    }
});

// NUEVO: Ruta para eliminar solicitudes
app.delete('/solicitudes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM solicitudes_renta WHERE id_solicitud = $1 RETURNING *', [id]);
        
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Solicitud no encontrada' });
        }
        
        res.json({ message: 'Solicitud eliminada correctamente', id_eliminado: id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al eliminar la solicitud' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor Node.js corriendo en el puerto ${PORT}`);
});