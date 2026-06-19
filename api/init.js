const db = require('./db');
const bcrypt = require('bcryptjs');

module.exports = async (req, res) => {
  // Protect with INIT_SECRET
  const secret = process.env.INIT_SECRET;
  const token = req.headers['x-init-secret'] || req.query.secret;
  if(!secret || token !== secret) return res.status(403).json({ error: 'forbidden' });

  try{
    // Create users and responses tables if not exists
    await db.query(`CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student','teacher')),
      created_at TIMESTAMP DEFAULT now()
    );`);

    await db.query(`CREATE TABLE IF NOT EXISTS responses (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      answers JSONB,
      created_at TIMESTAMP DEFAULT now()
    );`);

    // Create professor account if env vars provided
    const profUser = process.env.PROFESSOR_USERNAME;
    const profPass = process.env.PROFESSOR_PASSWORD;
    if(profUser && profPass){
      const hashed = await bcrypt.hash(profPass, 10);
      await db.query(`INSERT INTO users (username, password, role) VALUES ($1,$2,'teacher') ON CONFLICT (username) DO NOTHING`, [profUser, hashed]);
    }

    return res.json({ ok: true, message: 'tables_created' });
  }catch(err){ console.error(err); return res.status(500).json({ error: err.message }) }
};
