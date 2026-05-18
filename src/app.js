const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/config');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/trabajadores', require('./routes/trabajadores.routes'));
app.use('/api/turnos', require('./routes/turnos.routes'));
app.use('/api/cumplimiento', require('./routes/cumplimiento.routes'));
app.use('/api/auditoria', require('./routes/auditoria.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno', detail: err.message });
});

app.listen(config.port, () => {
  console.log(`SegurosJJ vulnerable en http://localhost:${config.port}`);
});
