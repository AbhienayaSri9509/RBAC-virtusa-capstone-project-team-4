/**
 * Tiny JSON-file data store. Keeps the project zero-setup (no database
 * server needed) while still persisting data between restarts.
 * Swap this module for MongoDB/MySQL later without touching the routes.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'db.json');
const MAX_AUDIT_ENTRIES = 500;

let db = null;

function persist() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

function reset() {
  const { buildSeed } = require('./seed');
  db = buildSeed();
  persist();
  return db;
}

function load() {
  if (db) return db;
  if (fs.existsSync(DB_PATH)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
      return db;
    } catch (err) {
      console.warn('db.json was unreadable, re-seeding.', err.message);
    }
  }
  return reset();
}

const newId = () => crypto.randomUUID();

/* ---------- users ---------- */

function publicUser(user) {
  if (!user) return null;
  // eslint-disable-next-line no-unused-vars
  const { passwordHash, ...safe } = user;
  return safe;
}

const listUsers = () => load().users;
const findUserById = (id) => load().users.find((u) => u.id === id) || null;
const findUserByEmail = (email) =>
  load().users.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;

function createUser(data) {
  const user = {
    id: newId(),
    status: 'active',
    department: '',
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
    ...data,
  };
  load().users.push(user);
  persist();
  return user;
}

function updateUser(id, changes) {
  const user = findUserById(id);
  if (!user) return null;
  Object.assign(user, changes);
  persist();
  return user;
}

function deleteUser(id) {
  const data = load();
  const before = data.users.length;
  data.users = data.users.filter((u) => u.id !== id);
  data.tasks = data.tasks.filter((t) => t.ownerId !== id);
  persist();
  return data.users.length < before;
}

const countActiveAdmins = () =>
  load().users.filter((u) => u.role === 'admin' && u.status === 'active').length;

/* ---------- tasks ---------- */

const listTasksFor = (ownerId) =>
  load().tasks.filter((t) => t.ownerId === ownerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

function createTask(ownerId, { title, priority }) {
  const task = { id: newId(), ownerId, title, priority, done: false, createdAt: new Date().toISOString() };
  load().tasks.push(task);
  persist();
  return task;
}

function updateTask(ownerId, id, changes) {
  const task = load().tasks.find((t) => t.id === id && t.ownerId === ownerId);
  if (!task) return null;
  Object.assign(task, changes);
  persist();
  return task;
}

function deleteTask(ownerId, id) {
  const data = load();
  const before = data.tasks.length;
  data.tasks = data.tasks.filter((t) => !(t.id === id && t.ownerId === ownerId));
  persist();
  return data.tasks.length < before;
}

const allTasks = () => load().tasks;

/* ---------- audit log ---------- */

function addAudit(entry) {
  const data = load();
  data.auditLogs.unshift({ id: newId(), at: new Date().toISOString(), ...entry });
  if (data.auditLogs.length > MAX_AUDIT_ENTRIES) data.auditLogs.length = MAX_AUDIT_ENTRIES;
  persist();
}

const listAudit = () => load().auditLogs;

module.exports = {
  load,
  reset,
  publicUser,
  listUsers,
  findUserById,
  findUserByEmail,
  createUser,
  updateUser,
  deleteUser,
  countActiveAdmins,
  listTasksFor,
  createTask,
  updateTask,
  deleteTask,
  allTasks,
  addAudit,
  listAudit,
};
