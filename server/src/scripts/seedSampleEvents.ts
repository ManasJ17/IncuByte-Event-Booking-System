import '../config/loadEnv';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Event } from '../models/Event';
import { Organizer } from '../models/Organizer';

const organizerEmail = 'sample-organizer@eventhub.local';
const organizerMarker = 'Development-only sample event organizer.';

const sampleEvents = [
  {
    eventCode: 'GTH-SAMPLE-TECH-01',
    name: 'Future Forward: AI & Product Summit',
    category: 'technology',
    venue: 'Bengaluru International Exhibition Centre, Bengaluru',
    dateTime: '2027-01-23T09:00:00+05:30',
    ticketPrice: 89,
    totalSeats: 420,
    description: 'A practical day of talks and workshops on applied AI, responsible product design, and the teams building what comes next.',
    posterUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-TECH-02',
    name: 'Open Source Builders Night',
    category: 'technology',
    venue: 'T-Hub, Hyderabad',
    dateTime: '2027-02-12T18:30:00+05:30',
    ticketPrice: 18,
    totalSeats: 180,
    description: 'Meet maintainers, discover new developer tools, and join friendly lightning talks followed by a hands-on community showcase.',
    posterUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-MUSIC-01',
    name: 'Monsoon Sessions: Indie Live',
    category: 'music',
    venue: 'Phoenix Marketcity Open Air Arena, Mumbai',
    dateTime: '2027-03-06T19:00:00+05:30',
    ticketPrice: 42,
    totalSeats: 1500,
    description: 'An open-air evening with three rising independent acts, warm acoustic sets, and a headline performance under the city lights.',
    posterUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-MUSIC-02',
    name: 'Symphony Under the Stars',
    category: 'music',
    venue: 'Siri Fort Auditorium, New Delhi',
    dateTime: '2027-04-17T19:30:00+05:30',
    ticketPrice: 55,
    totalSeats: 760,
    description: 'A candlelit orchestral program pairing beloved film themes with modern classical favorites, performed by the Delhi Chamber Ensemble.',
    posterUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-SPORT-01',
    name: 'Bengaluru City Half Marathon',
    category: 'sports',
    venue: 'Sree Kanteerava Stadium, Bengaluru',
    dateTime: '2027-02-28T06:00:00+05:30',
    ticketPrice: 24,
    totalSeats: 2400,
    description: 'Choose a 5K, 10K, or half-marathon route through the garden city, with timed starts, hydration points, and a lively finish village.',
    posterUrl: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-SPORT-02',
    name: 'Coastal Surf & Skate Weekend',
    category: 'sports',
    venue: 'Covelong Point, Chennai',
    dateTime: '2027-05-08T08:00:00+05:30',
    ticketPrice: 32,
    totalSeats: 900,
    description: 'A relaxed weekend of amateur surf heats, skate demos, beginner clinics, and live music beside the Bay of Bengal.',
    posterUrl: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-BIZ-01',
    name: 'Founders & Future: Startup Forum',
    category: 'business',
    venue: 'Jio World Convention Centre, Mumbai',
    dateTime: '2027-03-20T10:00:00+05:30',
    ticketPrice: 125,
    totalSeats: 560,
    description: 'A focused forum for founders and operators on sustainable growth, fundraising lessons, customer trust, and building resilient teams.',
    posterUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-EDU-01',
    name: 'Designing Tomorrow: Learning Lab',
    category: 'education',
    venue: 'India Habitat Centre, New Delhi',
    dateTime: '2027-01-30T09:30:00+05:30',
    ticketPrice: 28,
    totalSeats: 240,
    description: 'Educators and learners explore creative classrooms, digital literacy, and project-based learning in an interactive one-day workshop.',
    posterUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-EDU-02',
    name: 'Young Innovators Science Fair',
    category: 'education',
    venue: 'Science City, Kolkata',
    dateTime: '2027-04-03T10:00:00+05:30',
    ticketPrice: 12,
    totalSeats: 1100,
    description: 'A full day of student-built experiments, robotics demonstrations, planetarium sessions, and approachable science activities for families.',
    posterUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85'
  },
  {
    eventCode: 'GTH-SAMPLE-ENT-01',
    name: 'The Grand Improv Showcase',
    category: 'entertainment',
    venue: 'The Habitat, Mumbai',
    dateTime: '2027-02-06T20:00:00+05:30',
    ticketPrice: 21,
    totalSeats: 310,
    description: 'Quick-witted performers turn audience suggestions into a one-night-only comedy show. Doors open early for food and a relaxed pre-show.',
    posterUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=85'
  }
] as const;

function databaseIdentity(uri: string) {
  const parsed = new URL(uri);
  return `${parsed.host.toLowerCase()}${parsed.pathname.replace(/\/+$/, '')}`;
}

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Sample events can only be seeded outside production.');
  }
  const uri = process.env.MONGODB_URI_DEVELOPMENT;
  if (!uri) throw new Error('Set MONGODB_URI_DEVELOPMENT to a separate development database before seeding.');
  if (process.env.MONGODB_URI && databaseIdentity(uri) === databaseIdentity(process.env.MONGODB_URI)) {
    throw new Error('MONGODB_URI_DEVELOPMENT must point to a database separate from MONGODB_URI.');
  }
  const databaseName = new URL(uri).pathname.replace(/^\/|\/$/g, '');
  if (!/(^|[-_])dev(elopment)?$/i.test(databaseName)) {
    throw new Error('The development database name must end in "dev" or "development".');
  }

  await mongoose.connect(uri);
  const organizer = await Organizer.findOne({ email: organizerEmail });
  if (organizer && organizer.description !== organizerMarker) {
    throw new Error('The reserved sample organizer email is already in use by another account.');
  }
  const codes = sampleEvents.map((event) => event.eventCode);
  const existing = await Event.find({ eventCode: { $in: codes } }).select('eventCode organizerId').lean();
  if (existing.length && (!organizer || existing.some((event) => !event.organizerId?.equals(organizer._id)))) {
    throw new Error('A sample event code is already owned by a non-sample event; no existing events were changed.');
  }

  const sampleOrganizer = organizer || await Organizer.create({
    name: 'Gather Sample Events',
    organizationName: 'Gather Community',
    email: organizerEmail,
    phone: '+1 555 010 2027',
    passwordHash: await bcrypt.hash(randomBytes(32).toString('hex'), 12),
    description: organizerMarker,
    status: 'approved'
  });
  if (sampleOrganizer.status !== 'approved') {
    sampleOrganizer.status = 'approved';
    await sampleOrganizer.save();
  }

  const existingCodes = new Set(existing.map((event) => event.eventCode));
  const missing = sampleEvents.filter((event) => !existingCodes.has(event.eventCode));
  if (missing.length) {
    await Event.insertMany(missing.map((event) => ({
      ...event,
      dateTime: new Date(event.dateTime),
      availableSeats: event.totalSeats,
      organizerId: sampleOrganizer._id
    })));
  }
  console.log(`Sample event seed complete: ${missing.length} created, ${existing.length} already present.`);
}

seed()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown seed error.';
    console.error(`Unable to seed sample events: ${message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[database URL redacted]')}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
