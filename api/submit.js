const db = require('./db');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

module.exports = async (req, res) => {
  if(req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  const auth = req.headers['authorization'] || '';
  let user = null;
  if(auth.startsWith('Bearer ')){
    try{ user = jwt.verify(auth.slice(7), JWT_SECRET); }catch(e){ /* ignore - allow anonymous? */ }
  }

  const { answers } = req.body || {};
  if(!answers || typeof answers !== 'object') return res.status(400).json({ error: 'answers required as object' });

  try{
    if(user){
      await db.query('INSERT INTO responses (user_id, answers) VALUES ($1, $2)', [user.id, answers]);
      return res.json({ ok: true });
    } else {
      // anonymous: create a placeholder user with username 'guest_<ts>' and store
      const username = `guest_${Date.now()}`;
      const pw = Math.random().toString(36).slice(2);
      const ins = await db.query('INSERT INTO users (username, password, role) VALUES ($1,$2,$3) RETURNING id, username', [username, pw, 'student']);
      const uid = ins.rows[0].id;
      await db.query('INSERT INTO responses (user_id, answers) VALUES ($1, $2)', [uid, answers]);
      return res.json({ ok:true, note: 'submitted as guest', username: ins.rows[0].username });
    }
  }catch(err){ console.error(err); return res.status(500).json({ error: err.message }) }
};
