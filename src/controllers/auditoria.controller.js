const pool = require('../db/pool');

async function list(req, res) {
  const { modulo = '', accion = '', username = '' } = req.query;
  const result = await pool.query(`
    SELECT *
    FROM auditoria
    WHERE modulo ILIKE '%${modulo}%'
      AND accion ILIKE '%${accion}%'
      AND username ILIKE '%${username}%'
    ORDER BY fecha_hora DESC
    LIMIT 200
  `);
  res.json(result.rows);
}

module.exports = { list };
