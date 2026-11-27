import { test, expect } from '@playwright/test';
import http from 'http';
import type { AddressInfo } from 'net';

/**
 * Examples of Playwright's API request client.
 *
 * These used to call the public reqres.in demo service, which made the suite
 * depend on a third-party site's availability, rate limits, and API-key rules.
 * They now run against a local stub that returns the same response shapes, so
 * the results are deterministic. They exercise Playwright's `request` client,
 * not this app's backend.
 */
let server: http.Server;
let baseURL: string;

const readBody = (req: http.IncomingMessage) =>
  new Promise<string>((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
  });

test.beforeAll(async () => {
  server = http.createServer(async (req, res) => {
    const send = (status: number, payload?: unknown) => {
      res.writeHead(status, payload === undefined ? {} : { 'Content-Type': 'application/json' });
      res.end(payload === undefined ? undefined : JSON.stringify(payload));
    };
    const body = await readBody(req);
    const input = body ? JSON.parse(body) : {};

    if (req.url === '/api/users/2' && req.method === 'GET') {
      return send(200, {
        data: { id: 2, email: 'janet.weaver@reqres.in', first_name: 'Janet', last_name: 'Weaver' },
      });
    }
    if (req.url === '/api/users/2' && req.method === 'PUT') {
      return send(200, { ...input, updatedAt: new Date(0).toISOString() });
    }
    if (req.url === '/api/users/2' && req.method === 'DELETE') {
      return send(204);
    }
    if (req.url === '/api/users' && req.method === 'POST') {
      return send(201, { ...input, id: '1', createdAt: new Date(0).toISOString() });
    }
    return send(404, { error: 'not found' });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test('API Delete request', async ({ request }) => {
  const response = await request.delete(`${baseURL}/api/users/2`, {
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': 'reqres-free-v1',
    },
  });
  expect(response.status()).toBe(204);
});

test('API Put request', async ({ request }) => {
  const response = await request.put(`${baseURL}/api/users/2`, {
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': 'reqres-free-v1',
    },
    data: {
      name: 'Riley',
      job: 'Student Developer',
    },
  });

  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toContain('Riley');
  console.log(await response.json());
});

test('API Post request', async ({ request }) => {
  const response = await request.post(`${baseURL}/api/users`, {
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': 'reqres-free-v1',
    },
    data: {
      name: 'Riley',
      job: 'Student Developer',
    },
  });

  expect(response.status()).toBe(201);
  const text = await response.text();
  expect(text).toContain('Riley');
  console.log(await response.json());
});

test('API Get request', async ({ request }) => {
  const response = await request.get(`${baseURL}/api/users/2`);
  expect(response.status()).toBe(200);
  const json = await response.json();
  expect(json.data).toBeDefined();
  expect(json.data.id).toBe(2);
  expect(json.data.email).toContain('@reqres.in');
  console.log(json);
});
