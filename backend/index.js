const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'fleet.db');
const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');

db.prepare(`
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL
);
`).run();

db.prepare(`
CREATE TABLE IF NOT EXISTS devices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  owner_id INTEGER,
  FOREIGN KEY (owner_id) REFERENCES employees(id) ON DELETE SET NULL
);
`).run();

const countEmployees = db.prepare("SELECT COUNT(*) AS count FROM employees").get().count;
const countDevices = db.prepare("SELECT COUNT(*) AS count FROM devices").get().count;

if (countEmployees === 0) {
  db.prepare("INSERT INTO employees (name, role) VALUES (?, ?)").run("John Doe", "Developer");
  db.prepare("INSERT INTO employees (name, role) VALUES (?, ?)").run("Jane Smith", "Designer");
  db.prepare("INSERT INTO employees (name, role) VALUES (?, ?)").run("James Dupont", "Marketing Specialist");
  console.log("✅ Seed employees done");
}

if (countDevices === 0) {
  const employees = db.prepare("SELECT id FROM employees ORDER BY id ASC LIMIT 3").all();
  if (employees.length >= 3) {
    db.prepare("INSERT INTO devices (name, type, owner_id) VALUES (?, ?, ?)").run("MacBook M1", "Laptop", employees[0].id);
    db.prepare("INSERT INTO devices (name, type, owner_id) VALUES (?, ?, ?)").run("Dell Monitor", "Display", employees[1].id);
    db.prepare("INSERT INTO devices (name, type, owner_id) VALUES (?, ?, ?)").run("Logitech Mouse", "Peripheral", employees[2].id);
    console.log("✅ Seed devices done");
  } else {
    console.warn("⚠️ Pas assez d'employés pour assigner des devices (seed partiel).");
  }
}



const getEmployeeById = (id) => db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
const getDeviceById = (id) => db.prepare('SELECT * FROM devices WHERE id = ?').get(id);

app.get('/employees', (req, res) => {
  const { role } = req.query;
  const stmt = role
    ? db.prepare('SELECT * FROM employees WHERE role = ? ORDER BY id DESC')
    : db.prepare('SELECT * FROM employees ORDER BY id DESC');
  const rows = role ? stmt.all(role) : stmt.all();
  res.json(rows);
});

app.post('/employees', (req, res) => {
  const { name, role } = req.body;
  if (!name || !role) return res.status(400).json({ error: 'name and role required' });
  const info = db.prepare('INSERT INTO employees (name, role) VALUES (?, ?)').run(name, role);
  const created = getEmployeeById(info.lastInsertRowid);
  res.status(201).json(created);
});

app.put('/employees/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, role } = req.body;
  const emp = getEmployeeById(id);
  if (!emp) return res.status(404).json({ error: 'employee not found' });
  db.prepare('UPDATE employees SET name = ?, role = ? WHERE id = ?').run(name ?? emp.name, role ?? emp.role, id);
  res.json(getEmployeeById(id));
});

app.delete('/employees/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM employees WHERE id = ?').run(id);
  res.json({ deleted: info.changes }); 
});

app.get('/devices', (req, res) => {
  const { type, owner } = req.query;
  let query = `
    SELECT devices.*, employees.name AS ownerName, employees.role AS ownerRole
    FROM devices
    LEFT JOIN employees ON devices.owner_id = employees.id
  `;
  const where = [];
  const params = [];
  if (type) { where.push('devices.type = ?'); params.push(type); }
  if (owner) { where.push('devices.owner_id = ?'); params.push(owner); }
  if (where.length) query += ' WHERE ' + where.join(' AND ');
  query += ' ORDER BY devices.id DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

app.post('/devices', (req, res) => {
  const { name, type, owner_id } = req.body;
  if (!name || !type) return res.status(400).json({ error: 'name and type required' });
  const info = db.prepare('INSERT INTO devices (name, type, owner_id) VALUES (?, ?, ?)').run(name, type, owner_id ?? null);
  const created = getDeviceById(info.lastInsertRowid);
  res.status(201).json(created);
});

app.put('/devices/:id', (req, res) => {
  const id = Number(req.params.id);
  const device = getDeviceById(id);
  if (!device) return res.status(404).json({ error: 'device not found' });
  const { name, type, owner_id } = req.body;
  db.prepare('UPDATE devices SET name = ?, type = ?, owner_id = ? WHERE id = ?')
    .run(name ?? device.name, type ?? device.type, owner_id ?? device.owner_id, id);
  res.json(getDeviceById(id));
});

app.delete('/devices/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM devices WHERE id = ?').run(id);
  res.json({ deleted: info.changes });
});

app.get('/', (req, res) => res.send('Fleet-test API running'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
