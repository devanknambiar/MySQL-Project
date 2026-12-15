import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

test('rejects invalid employee identifiers before database access', async () => {
  const response = await fetch(`${baseUrl}/employees/not-an-id`);
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Validation failed');
});

test('allows CORS preflight from the loopback IP frontend URL', async () => {
  const response = await fetch(`${baseUrl}/projects`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://127.0.0.1:5173',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'content-type'
    }
  });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5173');
});

test('rejects project deadlines earlier than their start dates', async () => {
  const response = await fetch(`${baseUrl}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Invalid dates', start_date: '2026-03-02', deadline: '2026-03-01' })
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /cannot be earlier/);
});

test('rejects unsupported task filters before database access', async () => {
  const response = await fetch(`${baseUrl}/tasks?priority=CRITICAL`);
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Validation failed');
});

test('requires task due dates to use the date-only format', async () => {
  const response = await fetch(`${baseUrl}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      project_id: 1,
      emp_id: null,
      title: 'Date format validation',
      priority: 'LOW',
      status: 'TODO',
      due_date: '2026-03-01T10:00:00Z'
    })
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Validation failed');
});
