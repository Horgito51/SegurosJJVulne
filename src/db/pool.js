const { Pool } = require('pg');
const config = require('../config/config');

module.exports = new Pool(config.db);
