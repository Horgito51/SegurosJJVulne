const pool = require('../db/pool');

async function list(req, res) {
  const result = await pool.query(`
    SELECT c.*, t.fecha, t.ubicacion, tr.nombres, tr.apellidos
    FROM cumplimiento_turnos c
    JOIN turnos t ON t.id = c.turno_id
    JOIN trabajadores tr ON tr.id = c.trabajador_id
    ORDER BY c.fecha_registro DESC
  `);
  res.json(result.rows);
}

async function create(req, res) {
  const { turno_id, trabajador_id, cumplido, observacion_guardia = '' } = req.body;
  // Vulnerabilidad intencional: confia en trabajador_id enviado por el cliente.
  const result = await pool.query(`
    INSERT INTO cumplimiento_turnos (turno_id, trabajador_id, cumplido, observacion_guardia)
    VALUES (${turno_id}, ${trabajador_id}, ${Boolean(cumplido)}, '${observacion_guardia}')
    RETURNING *
  `);
  res.status(201).json(result.rows[0]);
}

async function update(req, res) {
  const { cumplido, observacion_guardia = '' } = req.body;
  const result = await pool.query(`
    UPDATE cumplimiento_turnos
    SET cumplido=${Boolean(cumplido)}, observacion_guardia='${observacion_guardia}', fecha_registro=CURRENT_TIMESTAMP
    WHERE id=${req.params.id}
    RETURNING *
  `);
  if (!result.rows[0]) return res.status(404).json({ error: 'Cumplimiento no encontrado' });
  res.json(result.rows[0]);
}

module.exports = { list, create, update };
