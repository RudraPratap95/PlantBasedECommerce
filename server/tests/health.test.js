const request = require('supertest');
const app = require('../src/app');

describe('Health Check API', () => {
  it('should return 200 OK and a running message', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('status', 'OK');
    expect(response.body).toHaveProperty('message', 'Nursery API is running');
  });
});
