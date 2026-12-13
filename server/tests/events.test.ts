import request from 'supertest';
import { app } from '../src/app';
import { createEvent, createUser } from './setup';

describe('events API', () => {
  it('creates, searches, updates and deletes events for admins only', async () => {
    const admin = await createUser('admin');
    const user = await createUser('user');
    const payload = {
      eventCode: 'UNIQUE-1', name: 'Jazz Night', description: 'Jazz',
      venue: 'Blue Hall', category: 'concert',
      dateTime: new Date(Date.now() + 86400000 * 5).toISOString(),
      ticketPrice: 50, totalSeats: 20
    };
    expect((await request(app).post('/api/events').set('Authorization', `Bearer ${user.token}`).send(payload)).status).toBe(403);
    expect((await request(app).post('/api/events').set('Authorization', `Bearer ${admin.token}`).send(payload)).status).toBe(201);
    expect((await request(app).post('/api/events').set('Authorization', `Bearer ${admin.token}`).send(payload)).status).toBe(409);
    const result = await request(app).get('/api/events/search?name=jazz&venue=blue&minPrice=30&maxPrice=60');
    expect(result.status).toBe(200);
    expect(result.body.data.events).toHaveLength(1);
    const eventId = result.body.data.events[0]._id;
    expect((await request(app).put(`/api/events/${eventId}`).set('Authorization', `Bearer ${admin.token}`).send({ ticketPrice: 65 })).status).toBe(200);
    expect((await request(app).delete(`/api/events/${eventId}`).set('Authorization', `Bearer ${admin.token}`)).status).toBe(200);
  });

  it('validates event seat and price fields', async () => {
    const admin = await createUser('admin');
    const response = await request(app).post('/api/events').set('Authorization', `Bearer ${admin.token}`).send({
      eventCode: 'INVALID', name: 'Bad Event', description: 'Bad', venue: 'Hall', category: 'concert',
      dateTime: new Date(Date.now() + 86400000).toISOString(), ticketPrice: -1, totalSeats: 1.5
    });
    expect(response.status).toBe(400);
  });

  it('supports adding seats only for admins with positive integer amounts', async () => {
    const admin = await createUser('admin');
    const user = await createUser('user');
    const event = await createEvent();
    expect((await request(app).post(`/api/events/${event.id}/add-seats`).set('Authorization', `Bearer ${user.token}`).send({ seats: 5 })).status).toBe(403);
    expect((await request(app).post(`/api/events/${event.id}/add-seats`).set('Authorization', `Bearer ${admin.token}`).send({ seats: 0 })).status).toBe(400);
    const response = await request(app).post(`/api/events/${event.id}/add-seats`).set('Authorization', `Bearer ${admin.token}`).send({ seats: 5 });
    expect(response.status).toBe(200);
    expect(response.body.data.event.availableSeats).toBe(15);
  });
});
