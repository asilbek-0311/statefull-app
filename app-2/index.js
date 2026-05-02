const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const pool = new Pool({
  host: process.env.DB_HOST || 'postgres',
  user: process.env.DB_USER || 'user',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'mydb',
});

pool.query(`CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
)`).catch(err => console.log('Table already exists, skipping...'));

app.get('/', async (req, res) => {
  const result = await pool.query('SELECT * FROM messages ORDER BY created_at DESC');
  const rows = result.rows.map(r => `<li>${r.content} — ${r.created_at}</li>`).join('');

  res.send(`
    <html>
    <body style="background-color: #c0e6ad; font-family: sans-serif; padding: 40px;">
      <h1>App 2 (Green)</h1>
      <form method="POST" action="/insert">
        <input name="content" placeholder="Type something..." required />
        <button type="submit">Insert</button>
      </form>
      <h2>Messages from DB</h2>
      <ul>${rows || '<li>No messages yet</li>'}</ul>
    </body>
    </html>
  `);
});

app.post('/insert', async (req, res) => {
  const { content } = req.body;
  await pool.query('INSERT INTO messages (content) VALUES ($1)', [content]);
  res.redirect('/');
});

app.listen(3000, () => console.log('App1 running on port 3000'));