/**
 * Builds the initial database. Run `npm run seed` to reset everything
 * back to these demo accounts.
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { ROLES } = require('../config/roles');

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

function buildSeed() {
  const hash = (pw) => bcrypt.hashSync(pw, 10);

  const users = [
    { name: 'Sanjay S', email: 'admin@sec.edu', password: 'Admin@123', role: ROLES.ADMIN, department: 'CSE · Team 4', createdAt: daysAgo(40) },
    { name: 'Abhienaya Sri S', email: 'user@sec.edu', password: 'User@123', role: ROLES.USER, department: 'CSE · Team 4', createdAt: daysAgo(38) },
    { name: 'Raveen T', email: 'raveen@sec.edu', password: 'User@123', role: ROLES.USER, department: 'CSE · Team 4', createdAt: daysAgo(30) },
    { name: 'Rakesh R', email: 'rakesh@sec.edu', password: 'User@123', role: ROLES.USER, department: 'CSE · Team 4', createdAt: daysAgo(21) },
    { name: 'Afra Mariyam A', email: 'afra@sec.edu', password: 'User@123', role: ROLES.ADMIN, department: 'CSE · Team 4', createdAt: daysAgo(14) },
    { name: 'Guest Account', email: 'suspended@sec.edu', password: 'User@123', role: ROLES.USER, department: 'Visitors', status: 'suspended', createdAt: daysAgo(6) },
  ].map((u) => ({
    id: crypto.randomUUID(),
    name: u.name,
    email: u.email,
    passwordHash: hash(u.password),
    role: u.role,
    department: u.department,
    status: u.status || 'active',
    createdAt: u.createdAt,
    lastLoginAt: null,
  }));

  const demoUser = users.find((u) => u.email === 'user@sec.edu');
  const tasks = [
    { title: 'Write route guard for /admin routes', priority: 'high', done: true },
    { title: 'Add 403 page with "go back" action', priority: 'medium', done: true },
    { title: 'Test authorization middleware with Postman', priority: 'high', done: false },
    { title: 'Prepare demo script for review', priority: 'medium', done: false },
    { title: 'Update README screenshots', priority: 'low', done: false },
  ].map((t, i) => ({
    id: crypto.randomUUID(),
    ownerId: demoUser.id,
    title: t.title,
    priority: t.priority,
    done: t.done,
    createdAt: daysAgo(10 - i),
  }));

  return { users, tasks, auditLogs: [] };
}

module.exports = { buildSeed };

// Allow `node src/data/seed.js --reset`
if (require.main === module) {
  const store = require('./store');
  store.reset();
  console.log('Database reset with demo accounts.');
}
