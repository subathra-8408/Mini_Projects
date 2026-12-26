
// Integration tests: route, JSON parsing and fine logic working together
const request = require('supertest');
const app = require('../app');

const post = (body) => request(app).post('/api/fine').send(body);

describe('POST /api/fine', () => {
  test('returns days late and fine', async () => {
    const res = await post({
      dueDate: '2026-12-01',
      returnDate: '2026-12-11'
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ daysLate: 10, fine: 35 });
  });

  test('returns zero fine for an on-time return', async () => {
    const res = await post({
      dueDate: '2026-12-01',
      returnDate: '2026-12-01'
    });

    expect(res.body).toEqual({ daysLate: 0, fine: 0 });
  });

  test('returns 400 when a date is missing', async () => {
    const res = await post({ dueDate: '2026-12-01' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Date must be YYYY-MM-DD');
  });

  test('serves the web page', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.text).toContain('Library Fine Calculator');
  });
});
