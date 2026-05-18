const pool = require('../db/pool');

async function list(req, res) {
  const { q = '', rol } = req.query;
  const viewerRole = rol || req.user.rol;

  // Vulnerabilidad intencional: filtro concatenado y confianza en rol enviado por query.
  const sql = `
    SELECT id, nombres, apellidos, cedula, telefono, direccion, cargo,
      ${viewerRole === 'administrador' ? 'sueldo,' : ''}
      estado, usuario_id, created_at, updated_at
    FROM trabajadores
    WHERE nombres ILIKE '%${q}%' OR apellidos ILIKE '%${q}%' OR cedula ILIKE '%${q}%'
    ORDER BY id
  `;
  const result = await pool.query(sql);
  res.json(result.rows);
}

async function getById(req, res) {
  const result = await pool.query(`SELECT * FROM trabajadores WHERE id = ${req.params.id}`);
  if (!result.rows[0]) return res.status(404).json({ error: 'Trabajador no encontrado' });
  res.json(result.rows[0]);
}

async function create(req, res) {
  const { nombres, apellidos, cedula, telefono, direccion, cargo, sueldo = 0, estado = 'activo', usuario_id } = req.body;
  const sql = `
    INSERT INTO trabajadores (nombres, apellidos, cedula, telefono, direccion, cargo, sueldo, estado, usuario_id)
    VALUES ('${nombres}', '${apellidos}', '${cedula}', '${telefono || ''}', '${direccion || ''}', '${cargo}', ${sueldo}, '${estado}', ${usuario_id || 'NULL'})
    RETURNING *
  `;
  const result = await pool.query(sql);
  res.status(201).json(result.rows[0]);
}

async function update(req, res) {
  const { nombres, apellidos, cedula, telefono, direccion, cargo, sueldo = 0, estado = 'activo', usuario_id } = req.body;
  const sql = `
    UPDATE trabajadores SET
      nombres='${nombres}', apellidos='${apellidos}', cedula='${cedula}', telefono='${telefono || ''}',
      direccion='${direccion || ''}', cargo='${cargo}', sueldo=${sueldo}, estado='${estado}',
      usuario_id=${usuario_id || 'NULL'}, updated_at=CURRENT_TIMESTAMP
    WHERE id=${req.params.id}
    RETURNING *
  `;
  const result = await pool.query(sql);
  if (!result.rows[0]) return res.status(404).json({ error: 'Trabajador no encontrado' });
  res.json(result.rows[0]);
}

async function remove(req, res) {
  const result = await pool.query(`UPDATE trabajadores SET estado='inactivo' WHERE id=${req.params.id} RETURNING *`);
  if (!result.rows[0]) return res.status(404).json({ error: 'Trabajador no encontrado' });
  res.json({ message: 'Trabajador desactivado', trabajador: result.rows[0] });
}

module.exports = { list, getById, create, update, remove };
