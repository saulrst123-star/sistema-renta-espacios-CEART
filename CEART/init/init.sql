-- Tabla de usuarios
CREATE TABLE if not exists usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nombre_institucion VARCHAR(150) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    telefono VARCHAR(20)
);

-- Tabla de espacios
CREATE TABLE if not exists espacios (
    id_espacio SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    capacidad INT,
    precio_por_hora NUMERIC(10,2) NOT NULL
);

-- Tabla de solicitudes de renta
CREATE TABLE if not exists solicitudes_renta (
    id_solicitud SERIAL PRIMARY KEY,
    id_usuario INT REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    id_espacio INT REFERENCES espacios(id_espacio) ON DELETE CASCADE,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    necesidades TEXT,
    presupuesto_estimado NUMERIC(10,2),
    status VARCHAR(50) DEFAULT 'Aprobada', 
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


INSERT INTO espacios (nombre, descripcion, capacidad, precio_por_hora)
VALUES
( 'Sala de exposiciones', 'Espacio amplio para eventos culturales', 200, 500.00), 
( 'Galería', 'Área para exposiciones artísticas', 50, 300.00), 
( 'Aula Taller', 'Sala para talleres y cursos', 30, 200.00), 
( 'Auditorio', 'Espacio para conferencias y presentaciones', 150, 400.00);

-- Datos de prueba para Usuarios:
INSERT INTO usuarios (nombre_institucion, correo, telefono)
VALUES
('Universidad Tecnológica', 'uni_tec@email.com', '123-456-7890'),
('Colectivo Artístico "Mural"', 'colectivo_mural@email.com', '987-654-3210');

-- Datos de prueba para Solicitudes (para que la lista no esté vacía al inicio)
-- Solicitud 1 (Conflicto Potencial): Sala de exposiciones del 18 al 19 Nov 08:30 a 10:30 (Aprobada)
INSERT INTO solicitudes_renta (id_usuario, id_espacio, fecha_inicio, fecha_fin, hora_inicio, hora_fin, necesidades, presupuesto_estimado, status)
VALUES
(1, 1, '2025-11-18', '2025-11-19', '08:30:00', '10:30:00', 'Proyectores y sonido.', 1500.00, 'Aprobada');

-- Solicitud 2 (Conflicto Potencial): Sala de exposiciones del 18 al 19 Nov 10:30 a 12:30 (Aprobada)
INSERT INTO solicitudes_renta (id_usuario, id_espacio, fecha_inicio, fecha_fin, hora_inicio, hora_fin, necesidades, presupuesto_estimado, status)
VALUES
(1, 1, '2025-11-18', '2025-11-19', '10:30:00', '12:30:00', 'Escenario pequeño.', 2000.00, 'Aprobada');

-- Solicitud 3 (Pendiente): Galería del 20 al 21 Nov 09:30 a 11:30 (Pendiente)
INSERT INTO solicitudes_renta (id_usuario, id_espacio, fecha_inicio, fecha_fin, hora_inicio, hora_fin, necesidades, presupuesto_estimado, status)
VALUES
(2, 2, '2025-11-20', '2025-11-21', '09:30:00', '11:30:00', 'Muros móviles.', 1000.00, 'Pendiente');