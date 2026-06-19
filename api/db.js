const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
if(!connectionString) console.warn('WARNING: DATABASE_URL (NEON) not set; API DB calls will fail until configured.');

const pool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } });

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
