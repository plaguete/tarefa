const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

module.exports = async (req, res) => {
  if(req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  const { username, password, role } = req.body || {};
  if(!username || !password) return res.status(400).json({ error: 'username and password required' });

  try{
    // find user
    const r = await db.query('SELECT * FROM users WHERE username=$1', [username]);
    if(r.rowCount === 0){
      // allow auto-register for students
      if(role === 'student' || !role){
        const hashed = await bcrypt.hash(password, 10);
        const ins = await db.query('INSERT INTO users (username, password, role) VALUES ($1,$2,$3) RETURNING *', [username, hashed, 'student']);
        const user = ins.rows[0];
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
        return res.json({ token, role: user.role });
      }
      return res.status(401).json({ error: 'usuário não encontrado' });
    }

    const user = r.rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if(!ok) return res.status(401).json({ error: 'senha inválida' });

    // role check
    if(role && role !== user.role) return res.status(403).json({ error: 'role mismatch' });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
    return res.json({ token, role: user.role });
  }catch(err){ console.error(err); return res.status(500).json({ error: err.message }) }
};
