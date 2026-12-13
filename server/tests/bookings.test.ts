import request from 'supertest';
import { app } from '../src/app';
import { Booking } from '../src/models/Booking';
import { Event } from '../src/models/Event';
import { createEvent, createUser } from './setup';

describe('booking business rules', () => {
  it('books at the current price, decrements seats, and rejects invalid quantities without changes', async () => {
    const { user, token } = await createUser();
    const event = await createEvent();
    for (const tickets of [0, -1, 1.5, 11]) {
      expect((await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets })).status).toBe(400);
    }
    expect((await Event.findById(event.id))?.availableSeats).toBe(10);
    const booked = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 2 });
    expect(booked.status).toBe(201);
    expect(booked.body.data.booking.totalPrice).toBe(50);
    expect(booked.body.data.booking.unitPriceAtBooking).toBe(25);
    expect((await Event.findById(event.id))?.availableSeats).toBe(8);
    expect((await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${token}`)).body.data.bookings).toHaveLength(1);
    const other = await createUser();
    expect((await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${other.token}`)).body.data.bookings).toHaveLength(0);
    expect(user).toBeTruthy();
  });

  it('prevents sold-out and past-event bookings and concurrent overselling', async () => {
    const { token } = await createUser();
    const soldOut = await createEvent({ totalSeats: 0, availableSeats: 0 });
    expect((await request(app).post(`/api/events/${soldOut.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 })).status).toBe(409);
    const past = await createEvent({ dateTime: new Date(Date.now() - 1000), totalSeats: 2, availableSeats: 2 });
    expect((await request(app).post(`/api/events/${past.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 })).status).toBe(400);
    const scarce = await createEvent({ totalSeats: 2, availableSeats: 2 });
    const attempts = await Promise.all(Array.from({ length: 4 }, () =>
      request(app).post(`/api/events/${scarce.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 })
    ));
    expect(attempts.filter((item) => item.status === 201)).toHaveLength(2);
    expect((await Event.findById(scarce.id))?.availableSeats).toBe(0);
    expect(await Booking.countDocuments({ event: scarce.id, status: 'confirmed' })).toBe(2);
  });

  it('allows only the owner to cancel before start, once, and restores seats', async () => {
    const owner = await createUser();
    const stranger = await createUser();
    const event = await createEvent({ totalSeats: 5, availableSeats: 5 });
    const booking = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${owner.token}`).send({ tickets: 2 });
    const id = booking.body.data.booking._id;
    expect((await request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', `Bearer ${stranger.token}`)).status).toBe(403);
    expect((await request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', `Bearer ${owner.token}`)).status).toBe(200);
    expect((await Event.findById(event.id))?.availableSeats).toBe(5);
    expect((await request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', `Bearer ${owner.token}`)).status).toBe(409);
  });

  it('rejects cancellation after the event starts', async () => {
    const { token } = await createUser();
    const event = await createEvent({ dateTime: new Date(Date.now() + 86400000) });
    const response = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 });
    await Event.findByIdAndUpdate(event.id, { dateTime: new Date(Date.now() - 1000) });
    expect((await request(app).post(`/api/bookings/${response.body.data.booking._id}/cancel`).set('Authorization', `Bearer ${token}`)).status).toBe(400);
  });
});
