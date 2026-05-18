const pool = require('../db/pool');

async function list(req, res) {
  const trabajadorId = req.query.trabajador_id;
  const where = trabajadorId ? `WHERE t.trabajador_id = ${trabajadorId}` : '';
  const result = await pool.query(`
    SELECT t.*, tr.nombres, tr.apellidos
    FROM turnos t
    JOIN trabajadores tr ON tr.id = t.trabajador_id
    ${where}
    ORDER BY t.fecha, t.hora_inicio
  `);
  res.json(result.rows);
}

async function getById(req, res) {
  const result = await pool.query(`SELECT * FROM turnos WHERE id=${req.params.id}`);
  if (!result.rows[0]) return res.status(404).json({ error: 'Turno no encontrado' });
  res.json(result.rows[0]);
}

async function create(req, res) {
  const { trabajador_id, fecha, hora_inicio, hora_fin, ubicacion, observacion = '', estado = 'programado' } = req.body;
  const result = await pool.query(`
    INSERT INTO turnos (trabajador_id, fecha, hora_inicio, hora_fin, ubicacion, observacion, estado)
    VALUES (${trabajador_id}, '${fecha}', '${hora_inicio}', '${hora_fin}', '${ubicacion}', '${observacion}', '${estado}')
    RETURNING *
  `);
  res.status(201).json(result.rows[0]);
}

async function update(req, res) {
  const { trabajador_id, fecha, hora_inicio, hora_fin, ubicacion, observacion = '', estado = 'programado' } = req.body;
  const result = await pool.query(`
    UPDATE turnos SET trabajador_id=${trabajador_id}, fecha='${fecha}', hora_inicio='${hora_inicio}',
      hora_fin='${hora_fin}', ubicacion='${ubicacion}', observacion='${observacion}',
      estado='${estado}', updated_at=CURRENT_TIMESTAMP
    WHERE id=${req.params.id}
    RETURNING *
  `);
  if (!result.rows[0]) return res.status(404).json({ error: 'Turno no encontrado' });
  res.json(result.rows[0]);
}

async function remove(req, res) {
  const result = await pool.query(`UPDATE turnos SET estado='cancelado' WHERE id=${req.params.id} RETURNING *`);
  if (!result.rows[0]) return res.status(404).json({ error: 'Turno no encontrado' });
  res.json({ message: 'Turno cancelado', turno: result.rows[0] });
}

module.exports = { list, getById, create, update, remove };
