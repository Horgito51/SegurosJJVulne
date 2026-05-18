DROP TABLE IF EXISTS auditoria CASCADE;
DROP TABLE IF EXISTS cumplimiento_turnos CASCADE;
DROP TABLE IF EXISTS turnos CASCADE;
DROP TABLE IF EXISTS trabajadores CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(50) UNIQUE NOT NULL,
  descripcion TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  username VARCHAR(80) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol_id INTEGER NOT NULL REFERENCES roles(id),
  estado VARCHAR(20) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo', 'bloqueado')),
  otp_secret VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trabajadores (
  id SERIAL PRIMARY KEY,
  nombres VARCHAR(120) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  cedula VARCHAR(20) UNIQUE NOT NULL,
  telefono VARCHAR(30),
  direccion TEXT,
  cargo VARCHAR(80) NOT NULL,
  sueldo NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (sueldo >= 0),
  estado VARCHAR(20) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo')),
  usuario_id INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE turnos (
  id SERIAL PRIMARY KEY,
  trabajador_id INTEGER NOT NULL REFERENCES trabajadores(id),
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  ubicacion VARCHAR(160) NOT NULL,
  observacion TEXT,
  estado VARCHAR(20) NOT NULL DEFAULT 'programado' CHECK (estado IN ('programado', 'cancelado', 'completado')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CHECK (hora_fin > hora_inicio)
);

CREATE TABLE cumplimiento_turnos (
  id SERIAL PRIMARY KEY,
  turno_id INTEGER UNIQUE NOT NULL REFERENCES turnos(id),
  trabajador_id INTEGER NOT NULL REFERENCES trabajadores(id),
  cumplido BOOLEAN NOT NULL,
  observacion_guardia TEXT,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE auditoria (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER,
  username VARCHAR(80) DEFAULT 'sistema',
  rol VARCHAR(50) DEFAULT 'database',
  accion VARCHAR(30) NOT NULL,
  modulo VARCHAR(80) NOT NULL,
  descripcion TEXT,
  fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  datos_anteriores JSONB,
  datos_nuevos JSONB
);

CREATE OR REPLACE FUNCTION fn_registrar_auditoria()
RETURNS TRIGGER AS $$
DECLARE
  modulo_nombre TEXT := TG_TABLE_NAME;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO auditoria (accion, modulo, descripcion, datos_nuevos)
    VALUES ('INSERT', modulo_nombre, 'Registro creado desde trigger de base de datos', to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO auditoria (accion, modulo, descripcion, datos_anteriores, datos_nuevos)
    VALUES ('UPDATE', modulo_nombre, 'Registro actualizado desde trigger de base de datos', to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_auditoria_trabajadores
AFTER INSERT OR UPDATE ON trabajadores
FOR EACH ROW EXECUTE FUNCTION fn_registrar_auditoria();

CREATE TRIGGER trg_auditoria_turnos
AFTER INSERT OR UPDATE ON turnos
FOR EACH ROW EXECUTE FUNCTION fn_registrar_auditoria();

CREATE TRIGGER trg_auditoria_cumplimiento
AFTER INSERT OR UPDATE ON cumplimiento_turnos
FOR EACH ROW EXECUTE FUNCTION fn_registrar_auditoria();

CREATE TRIGGER trg_auditoria_usuarios
AFTER INSERT OR UPDATE ON usuarios
FOR EACH ROW EXECUTE FUNCTION fn_registrar_auditoria();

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
