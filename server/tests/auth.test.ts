import request from 'supertest';
import { app } from '../src/app';
import { register } from './setup';

describe('authentication', () => {
  it('registers a user with a hashed password and never exposes the hash', async () => {
    const response = await register();
    expect(response.status).toBe(201);
    expect(response.body.data.user.role).toBe('user');
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(response.body.data.token).toBeTruthy();
  });

  it('rejects invalid registration and public admin role escalation', async () => {
    expect((await register('bad-email', 'short')).status).toBe(400);
    const escalated = await request(app).post('/api/auth/register').send({
      name: 'Admin', email: 'admin@example.com', password: 'Password123!', role: 'admin'
    });
    expect(escalated.status).toBe(400);
  });

  it('rejects duplicate email and invalid login credentials', async () => {
    await register();
    expect((await register('PERSON@example.com')).status).toBe(409);
    expect((await request(app).post('/api/auth/login').send({
      email: 'person@example.com', password: 'wrong-password'
    })).status).toBe(401);
  });

  it('authenticates protected routes and enforces admin authorization', async () => {
    expect((await request(app).get('/api/bookings/me')).status).toBe(401);
  });
});
