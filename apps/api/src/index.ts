import { Hono } from 'hono';

const app = new Hono();

app.get('/v1/health', (c) => c.json({ object: 'health', status: 'ok' }));

app.get('/v1/invoices', (c) => c.json({ object: 'list', url: '/v1/invoices', has_more: false, data: [] }));
app.post('/v1/invoices', (c) => c.json({ id: 'inv_mock', object: 'invoice', status: 'draft' }, 201));

app.get('/v1/purchase_orders', (c) => c.json({ object: 'list', url: '/v1/purchase_orders', has_more: false, data: [] }));
app.get('/v1/sales_orders', (c) => c.json({ object: 'list', url: '/v1/sales_orders', has_more: false, data: [] }));
app.get('/v1/attendance_records', (c) => c.json({ object: 'list', url: '/v1/attendance_records', has_more: false, data: [] }));

export default app;
