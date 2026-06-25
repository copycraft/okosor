import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const db = new Database(join(__dirname, 'submissions.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

app.use(cors());
app.use(express.json());

app.post('/api/submit', (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const stmt = db.prepare('INSERT INTO submissions (name, email, phone, message) VALUES (?, ?, ?, ?)');
  const result = stmt.run(name, email, phone, message);
  res.json({ id: result.lastInsertRowid, message: 'Submission saved' });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'placeholder') {
    const token = Buffer.from('admin:' + Date.now()).toString('base64');
    res.json({ token, message: 'Login successful' });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.get('/api/submissions', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = auth.slice(7);
  const decoded = Buffer.from(token, 'base64').toString('utf-8');
  if (!decoded.startsWith('admin:')) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  const submissions = db.prepare('SELECT * FROM submissions ORDER BY created_at DESC').all();
  res.json(submissions);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
