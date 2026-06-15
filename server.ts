import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { collectStatus } from './scripts/collect-status.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JOBS_PATH = path.join(__dirname, 'data', 'jobs.json');
const TASKS_PATH = path.join(__dirname, 'data', 'tasks.json');
const STATUS_PATH = path.join(__dirname, 'data', 'status.json');

let lastRefreshed = 0;

async function refreshStatus(): Promise<void> {
  try {
    await collectStatus();
    lastRefreshed = Date.now();
    console.log('[status] refreshed at', new Date(lastRefreshed).toISOString());
  } catch (err) {
    console.error('[status] refresh failed:', err);
  }
}

interface Role {
  id: string;
  company: string;
  title: string;
  url: string;
  status: string;
  salary: string;
  location: string;
  dateAdded: string;
  notes: string;
  metrics: { key: string; value: string; filled: boolean }[];
  submitted: boolean;
}

function readRoles(): Role[] {
  const raw = readFileSync(JOBS_PATH, 'utf-8');
  return JSON.parse(raw).roles;
}

function writeRoles(roles: Role[]): void {
  writeFileSync(JOBS_PATH, JSON.stringify({ roles }, null, 2) + '\n', 'utf-8');
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const app = new Hono();
app.use('/*', cors());

// GET all roles
app.get('/api/roles', (c) => {
  const roles = readRoles();
  return c.json(roles);
});

// PUT update a role
app.put('/api/roles/:id', async (c) => {
  const id = c.req.param('id');
  const patch = await c.req.json();
  const roles = readRoles();
  const idx = roles.findIndex((r) => r.id === id);
  if (idx === -1) return c.json({ error: 'Not found' }, 404);
  roles[idx] = { ...roles[idx], ...patch };
  writeRoles(roles);
  return c.json(roles[idx]);
});

// DELETE a role
app.delete('/api/roles/:id', (c) => {
  const id = c.req.param('id');
  const roles = readRoles();
  const idx = roles.findIndex((r) => r.id === id);
  if (idx === -1) return c.json({ error: 'Not found' }, 404);
  const [removed] = roles.splice(idx, 1);
  writeRoles(roles);
  return c.json(removed);
});

// POST create a role
app.post('/api/roles', async (c) => {
  const body = await c.req.json();
  const id = slugify(body.company);
  const today = new Date().toISOString().slice(0, 10);
  const role: Role = {
    id,
    company: body.company || '',
    title: body.title || '',
    url: body.url || '',
    status: body.status || 'live',
    salary: body.salary || '',
    location: body.location || '',
    dateAdded: today,
    notes: body.notes || '',
    metrics: [],
    submitted: false,
  };
  const roles = readRoles();
  roles.push(role);
  writeRoles(roles);
  return c.json(role, 201);
});

// GET all tasks
app.get('/api/tasks', (c) => {
  const raw = readFileSync(TASKS_PATH, 'utf-8');
  const data = JSON.parse(raw);
  return c.json(data.tasks);
});

// GET system status
app.get('/api/status', (c) => {
  const raw = readFileSync(STATUS_PATH, 'utf-8');
  const data = JSON.parse(raw);
  return c.json({ ...data, last_refreshed: lastRefreshed });
});

// POST refresh system status on demand
app.get('/api/status/refresh', async (c) => {
  await refreshStatus();
  const raw = readFileSync(STATUS_PATH, 'utf-8');
  const data = JSON.parse(raw);
  return c.json({ ...data, last_refreshed: lastRefreshed });
});

// Auto-refresh status every 60 seconds
setInterval(refreshStatus, 60_000);

serve({ fetch: app.fetch, port: 3001 }, (info) => {
  console.log(`API server running on http://localhost:${info.port}`);
});
