/**
 * Personal tasks — regular users only. Every query is scoped to
 * req.user.id, so one user can never read or edit another's tasks.
 */
const express = require('express');
const store = require('../data/store');
const { authenticate } = require('../middleware/authenticate');
const { requirePermission } = require('../middleware/authorize');
const { PERMISSIONS } = require('../config/roles');
const { badRequest } = require('../middleware/errorHandler');

const router = express.Router();
const PRIORITIES = ['low', 'medium', 'high'];

router.use(authenticate);

router.get('/', requirePermission(PERMISSIONS.TASKS_VIEW), (req, res) => {
  const tasks = store.listTasksFor(req.user.id);
  res.json({
    tasks,
    summary: { total: tasks.length, done: tasks.filter((t) => t.done).length },
  });
});

router.post('/', requirePermission(PERMISSIONS.TASKS_MANAGE), (req, res) => {
  const title = String(req.body?.title || '').trim();
  const priority = req.body?.priority || 'medium';
  if (title.length < 2) return badRequest(res, 'Give the task a title.');
  if (title.length > 140) return badRequest(res, 'Keep the title under 140 characters.');
  if (!PRIORITIES.includes(priority)) return badRequest(res, 'Priority must be low, medium or high.');
  res.status(201).json({ task: store.createTask(req.user.id, { title, priority }) });
});

router.patch('/:id', requirePermission(PERMISSIONS.TASKS_MANAGE), (req, res) => {
  const changes = {};
  if (req.body?.done !== undefined) changes.done = Boolean(req.body.done);
  if (req.body?.title !== undefined) {
    const title = String(req.body.title).trim();
    if (title.length < 2) return badRequest(res, 'Give the task a title.');
    changes.title = title;
  }
  if (req.body?.priority !== undefined) {
    if (!PRIORITIES.includes(req.body.priority)) return badRequest(res, 'Invalid priority.');
    changes.priority = req.body.priority;
  }
  const task = store.updateTask(req.user.id, req.params.id, changes);
  if (!task) return res.status(404).json({ error: 'Not Found', code: 'TASK_NOT_FOUND', message: 'Task not found.' });
  return res.json({ task });
});

router.delete('/:id', requirePermission(PERMISSIONS.TASKS_MANAGE), (req, res) => {
  const ok = store.deleteTask(req.user.id, req.params.id);
  if (!ok) return res.status(404).json({ error: 'Not Found', code: 'TASK_NOT_FOUND', message: 'Task not found.' });
  return res.status(204).end();
});

module.exports = router;
