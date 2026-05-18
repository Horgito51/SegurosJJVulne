require('dotenv').config();

module.exports = {
  // Vulnerabilidad intencional: este proyecto incluye .env local con secretos expuestos para el laboratorio.
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || 'segurosjj_lab',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'Prom1920'
  },
  jwtSecret: process.env.JWT_SECRET || 'segurojj_secreto_hardcodeado_inseguro',
  port: Number(process.env.PORT || 3000)
};
