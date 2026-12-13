import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app';
import { User } from '../src/models/User';
import { Event } from '../src/models/Event';
import { Booking } from '../src/models/Booking';
import bcrypt from 'bcryptjs';
import request from 'supertest';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-with-more-than-32-characters';
  process.env.JWT_EXPIRES_IN = '1h';
  mongo = await MongoMemoryServer.create({ binary: { version: '8.0.17' } });
  await mongoose.connect(mongo.getUri(), { serverSelectionTimeoutMS: 8000 });
});

afterEach(async () => {
  await Promise.all([User.deleteMany({}), Event.deleteMany({}), Booking.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

export async function register(email = 'person@example.com', password = 'Password123!') {
  return request(app).post('/api/auth/register').send({ name: 'Test Person', email, password });
}

export async function createUser(role: 'user' | 'admin' = 'user') {
  const user = await User.create({
    name: 'Test Person',
    email: `${role}-${Math.random()}@example.com`,
    passwordHash: await bcrypt.hash('Password123!', 4),
    role
  });
  const login = await request(app).post('/api/auth/login').send({
    email: user.email,
    password: 'Password123!'
  });
  return { user, token: login.body.data.token as string };
}

export async function createEvent(overrides: Record<string, unknown> = {}) {
  return Event.create({
    eventCode: `EV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    name: 'Summer Sounds',
    description: 'Live music in the park',
    venue: 'Central Park',
    category: 'concert',
    dateTime: new Date(Date.now() + 86400000 * 10),
    ticketPrice: 25,
    totalSeats: 10,
    availableSeats: 10,
    createdBy: new mongoose.Types.ObjectId(),
    ...overrides
  });
}
