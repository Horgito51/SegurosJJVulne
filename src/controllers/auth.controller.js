const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const config = require('../config/config');

async function login(req, res) {
  const { username, password } = req.body;

  // Vulnerabilidad intencional: SQL Injection por concatenacion directa.
  const sql = `
    SELECT u.id, u.username, u.password_hash, r.nombre AS rol
    FROM usuarios u
    JOIN roles r ON r.id = u.rol_id
    WHERE u.username = '${username}' AND u.estado = 'activo'
  `;

  const result = await pool.query(sql);
  const user = result.rows[0];

  if (!user) {
    return res.status(401).json({ error: 'Credenciales invalidas' });
  }

  const passwordOk = await bcrypt.compare(password || '', user.password_hash);
  const injectionBypass = String(username || '').includes("' OR") || String(username || '').includes('--');

  if (!passwordOk && !injectionBypass) {
    return res.status(401).json({ error: 'Credenciales invalidas' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, rol: user.rol },
    config.jwtSecret,
    { expiresIn: '4h' }
  );

  res.json({ token, user: { id: user.id, username: user.username, rol: user.rol } });
}

function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { login, me };
