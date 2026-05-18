# SegurosJJ Vulnerable

Advertencia: este proyecto contiene vulnerabilidades intencionales para un laboratorio academico local. No debe usarse en produccion ni exponerse a internet.

## Objetivo

Demostrar fallas de seguridad en un mini sistema de gestion de personal de seguridad construido con Node.js, Express, PostgreSQL y frontend HTML/CSS/JS puro.

## Instalacion

1. Crear una base PostgreSQL llamada `segurosjj_lab`.
2. Cargar DDL y datos semilla desde la raiz del proyecto:

```bash
psql -U postgres -d segurosjj_lab -f database.sql
```

La conexion usa el archivo `.env`: host `localhost`, puerto `5432`, usuario `postgres`, base `segurosjj_lab` y clave `Prom1920`.

3. Instalar dependencias:

```bash
npm install
```

4. Alternativa desde Node.js para crear tablas y datos semilla si la base ya existe:

```bash
npm run setup-db
```

5. Ejecutar:

```bash
npm run dev
```

La aplicacion queda en `http://localhost:3000`.

## Usuarios De Prueba

- `admin` / `Admin123!` / administrador
- `guardia1` / `Guardia123!` / guardia
- `operativo1` / `Operativo123!` / operativo

## Vulnerabilidades Intencionales

- SQL Injection en `POST /api/auth/login`.
- SQL Injection en busqueda de trabajadores y filtros disponibles para el rol `operativo`.
- Secreto JWT y credenciales PostgreSQL hardcodeadas en `src/config/config.js`.
- Sin limite de intentos fallidos en login.
- Control de acceso debil: varias rutas confian en datos del cliente o solo ocultan opciones en frontend.
- Endpoints administrativos de usuarios sin middleware de rol real.
- Guardia puede intentar consultar turnos ajenos modificando parametros.

## Cadena De Ataque Controlada De Laboratorio

Rol inicial del atacante: `operativo1` con rol `operativo`. Este perfil deberia gestionar turnos, pero no administrar usuarios, roles, sueldos ni auditoria.

Modulo vulnerable utilizado: pantalla `Trabajadores`, campo `Buscar`, que llama a `GET /api/trabajadores?q=...`. En `src/controllers/trabajadores.controller.js` el valor `q` se concatena directamente dentro de la consulta SQL.

Informacion expuesta: mediante una inyeccion `UNION SELECT` se puede mezclar informacion de `usuarios` y `roles` dentro del resultado de trabajadores. Un payload local de demostracion para el campo de busqueda es:

```sql
' UNION SELECT u.id,u.username,r.nombre,u.estado,'usuario interno','sin permiso','rol expuesto','activo',u.rol_id,u.created_at,u.updated_at FROM usuarios u JOIN roles r ON r.id=u.rol_id --
```

La respuesta muestra identificadores internos, nombres de usuario, roles y `rol_id`. Esa informacion no deberia estar disponible para un usuario operativo.

Escalada conceptual: con el `rol_id` del administrador expuesto, el atacante llama directamente al endpoint administrativo vulnerable, que solo requiere estar autenticado:

```http
POST /api/usuarios
Authorization: Bearer <token_operativo>
Content-Type: application/json

{"username":"admin_lab","password":"AdminLab123!","rol_id":1,"estado":"activo"}
```

Tambien puede modificar un usuario existente con:

```http
PUT /api/usuarios/<id>/rol
Authorization: Bearer <token_operativo>
Content-Type: application/json

{"rol_id":1}
```

Impacto de seguridad: la falla combina exposicion de datos, ruptura de autorizacion y abuso de endpoints criticos. En un sistema real permitiria crear cuentas privilegiadas, cambiar roles, ocultar actividad y acceder a datos laborales sensibles.

Por que es peligroso: ocultar botones en la interfaz no protege el backend. Si las rutas administrativas aceptan tokens de cualquier rol y la busqueda concatena SQL, un usuario con permisos bajos puede descubrir datos internos y ejecutar operaciones de alto privilegio.

No corregir esta vulnerabilidad en este repositorio: este proyecto es solo para laboratorio local y no debe exponerse a redes publicas.

## Funcionalidades Administrativas Agregadas

- CRUD de usuarios desde el panel: crear, editar, asignar rol y desactivar.
- CRUD de trabajadores desde el panel administrador: crear, editar, desactivar, gestionar cargo, sueldo y usuario asociado.
- CRUD operativo de turnos: crear, editar y cancelar turnos.
- Botones de accion en tablas: Crear, Editar, Eliminar, Buscar, Guardar cambios y Cancelar.
- Modales simples para crear, editar y confirmar eliminaciones.
- Separacion visual por rol: administrador ve usuarios/auditoria; operativo gestiona trabajadores visibles y turnos; guardia ve turnos/cumplimiento.

## Correccion Esperada En La Version Segura

La version `SegurosJJCorregi` mitiga esta cadena con consultas parametrizadas, validacion de entradas, middleware de autorizacion por rol, restriccion real de endpoints administrativos, auditoria por triggers, eliminacion de exposicion innecesaria de usuarios/roles y proteccion de CRUD administrativos.

## Pruebas Sugeridas

- Login normal con usuarios semilla.
- Login con payload `admin' OR '1'='1' --`.
- Revisar codigo concatenado en `src/controllers/auth.controller.js`.
- Consultar trabajadores enviando `rol=administrador` desde la URL.
- Probar la inyeccion del campo Buscar de trabajadores con el usuario `operativo1`.
- Con el token de `operativo1`, intentar crear `admin_lab` mediante `POST /api/usuarios`.
- Consultar turnos con `trabajador_id` ajeno.
- Realizar multiples intentos de login sin bloqueo.
- Revisar registros generados en `auditoria`.
