const db = require('./db');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

module.exports = async (req, res) => {
  const auth = req.headers['authorization'] || '';
  if(!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'unauthorized' });
  let user;
  try{ user = jwt.verify(auth.slice(7), JWT_SECRET); }catch(e){ return res.status(401).json({ error: 'invalid token' }) }
  if(user.role !== 'teacher') return res.status(403).json({ error: 'forbidden' });

  try{
    const r = await db.query('SELECT r.id, u.username, r.answers, r.created_at FROM responses r JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC');
    return res.json(r.rows);
  }catch(err){ console.error(err); return res.status(500).json({ error: err.message }) }
};
