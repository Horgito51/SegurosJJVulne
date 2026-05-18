INSERT INTO roles (nombre, descripcion) VALUES
('administrador', 'Acceso completo al sistema'),
('guardia', 'Consulta sus turnos y registra cumplimiento'),
('operativo', 'Gestion operativa de turnos');

INSERT INTO usuarios (username, password_hash, rol_id, estado) VALUES
('admin', '$2a$10$FTEbvJVJ.Wlp85ccV2BhEu0Xx6Ay2.ZxdFazzepd5.i9m3TcbD0Hq', 1, 'activo'),
('guardia1', '$2a$10$YFGI9E2GwxGoNvIuTrDIO.wg90fRocL1yi73R022rsfWqPEG4JayK', 2, 'activo'),
('operativo1', '$2a$10$s0mpM7J0yvCDWB49XC7hRO0VcUNkttCTEsVkOTFzGlBD1n2SQ.l1S', 3, 'activo');

INSERT INTO trabajadores (nombres, apellidos, cedula, telefono, direccion, cargo, sueldo, estado, usuario_id) VALUES
('Juan', 'Guardia', '1710000001', '0991111111', 'Quito norte', 'Guardia de seguridad', 650.00, 'activo', 2),
('Maria', 'Lopez', '1710000002', '0992222222', 'Quito centro', 'Supervisora', 900.00, 'activo', NULL),
('Carlos', 'Perez', '1710000003', '0993333333', 'Quito sur', 'Guardia de seguridad', 620.00, 'activo', NULL);

INSERT INTO turnos (trabajador_id, fecha, hora_inicio, hora_fin, ubicacion, observacion, estado) VALUES
(1, CURRENT_DATE, '08:00', '16:00', 'Laboratorio A', 'Turno diurno', 'programado'),
(1, CURRENT_DATE + INTERVAL '1 day', '16:00', '23:00', 'Laboratorio B', 'Turno pendiente de cumplimiento', 'programado'),
(2, CURRENT_DATE, '07:00', '15:00', 'Ingreso principal', 'Supervision general', 'programado');

INSERT INTO cumplimiento_turnos (turno_id, trabajador_id, cumplido, observacion_guardia) VALUES
(1, 1, TRUE, 'Turno cumplido sin novedades');
