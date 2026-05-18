const bcrypt = require('bcryptjs');
const pool = require('../db/pool');

async function list(req, res) {
  const result = await pool.query(`
    SELECT u.id, u.username, u.estado, u.created_at, r.nombre AS rol
    FROM usuarios u JOIN roles r ON r.id = u.rol_id
    ORDER BY u.id
  `);
  res.json(result.rows);
}

async function create(req, res) {
  const { username, password, rol_id, estado = 'activo' } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(`
    INSERT INTO usuarios (username, password_hash, rol_id, estado)
    VALUES ('${username}', '${hash}', ${rol_id}, '${estado}')
    RETURNING id, username, rol_id, estado
  `);
  res.status(201).json(result.rows[0]);
}

async function update(req, res) {
  const { username, estado = 'activo', rol_id } = req.body;
  const result = await pool.query(`
    UPDATE usuarios SET username='${username}', estado='${estado}',
      rol_id=${rol_id || 'rol_id'}, updated_at=CURRENT_TIMESTAMP
    WHERE id=${req.params.id}
    RETURNING id, username, rol_id, estado
  `);
  if (!result.rows[0]) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(result.rows[0]);
}

async function updateRole(req, res) {
  const { rol_id } = req.body;
  const result = await pool.query(`
    UPDATE usuarios SET rol_id=${rol_id}, updated_at=CURRENT_TIMESTAMP
    WHERE id=${req.params.id}
    RETURNING id, username, rol_id, estado
  `);
  if (!result.rows[0]) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(result.rows[0]);
}

async function remove(req, res) {
  const result = await pool.query(`
    UPDATE usuarios SET estado='inactivo', updated_at=CURRENT_TIMESTAMP
    WHERE id=${req.params.id}
    RETURNING id, username, rol_id, estado
  `);
  if (!result.rows[0]) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json({ message: 'Usuario desactivado', usuario: result.rows[0] });
}

module.exports = { list, create, update, updateRole, remove };
