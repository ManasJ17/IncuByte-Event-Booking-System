import '../config/loadEnv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Event } from '../models/Event';
import { Organizer } from '../models/Organizer';

const organizers = [
  {
    key: 'NORTHSTAR',
    name: 'Asha Malhotra',
    organizationName: 'Northstar Live',
    email: 'asha.malhotra@sample-organizers.local',
    phone: '+91 98765 12001',
    description: 'Independent music and culture producers creating thoughtful live experiences across India.'
  },
  {
    key: 'ATLAS',
    name: 'Dev Patel',
    organizationName: 'Atlas Technology Collective',
    email: 'dev.patel@sample-organizers.local',
    phone: '+91 98765 12002',
    description: 'A community-led team bringing builders, researchers, and curious learners together.'
  },
  {
    key: 'PLAYFIELD',
    name: 'Leena Kapoor',
    organizationName: 'Playfield Sports Network',
    email: 'leena.kapoor@sample-organizers.local',
    phone: '+91 98765 12003',
    description: 'Inclusive sporting events and active weekends for players, supporters, and families.'
  },
  {
    key: 'CULTURE',
    name: 'Kabir Rao',
    organizationName: 'Culture & Canvas',
    email: 'kabir.rao@sample-organizers.local',
    phone: '+91 98765 12004',
    description: 'A creative collective for theatre, learning, and memorable community gatherings.'
  }
] as const;

const sampleEvents = [
  {
    organizerKey: 'NORTHSTAR',
    eventCode: 'GTH-DEMO-NORTHSTAR-01',
    name: 'Monsoon Sessions: Indie Live',
    category: 'music',
    venue: 'Phoenix Marketcity Open Air Arena, Mumbai',
    dateTime: '2027-01-16T19:00:00+05:30',
    ticketPrice: 42,
    totalSeats: 1500,
    availableSeats: 1320,
    description: 'An open-air evening with three rising independent acts, warm acoustic sets, and a headline performance beneath the city lights.',
    posterUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'NORTHSTAR',
    eventCode: 'GTH-DEMO-NORTHSTAR-02',
    name: 'Symphony Under the Stars',
    category: 'entertainment',
    venue: 'Siri Fort Auditorium, New Delhi',
    dateTime: '2027-02-20T19:30:00+05:30',
    ticketPrice: 55,
    totalSeats: 760,
    availableSeats: 760,
    description: 'A candlelit orchestral program pairing beloved film themes with modern classical favorites, performed by the Delhi Chamber Ensemble.',
    posterUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'NORTHSTAR',
    eventCode: 'GTH-DEMO-NORTHSTAR-03',
    name: 'The Vinyl Room: Listening Party',
    category: 'music',
    venue: 'The Piano Man Jazz Club, Gurugram',
    dateTime: '2027-03-13T20:00:00+05:30',
    ticketPrice: 25,
    totalSeats: 180,
    availableSeats: 96,
    description: 'Settle in for a guided listening night of soul, jazz, and rare records, with a guest selector and an intimate live set.',
    posterUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'NORTHSTAR',
    eventCode: 'GTH-DEMO-NORTHSTAR-04',
    name: 'Stories After Dark',
    category: 'entertainment',
    venue: 'Ranga Shankara, Bengaluru',
    dateTime: '2027-04-10T18:30:00+05:30',
    ticketPrice: 30,
    totalSeats: 320,
    availableSeats: 255,
    description: 'A spirited evening of short plays and true stories from emerging performers, followed by a relaxed audience conversation.',
    posterUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'NORTHSTAR',
    eventCode: 'GTH-DEMO-NORTHSTAR-05',
    name: 'Founders & Frequencies',
    category: 'business',
    venue: 'The Quorum, Mumbai',
    dateTime: '2027-05-22T17:00:00+05:30',
    ticketPrice: 48,
    totalSeats: 240,
    availableSeats: 188,
    description: 'A welcoming evening for independent creators and founders to share how they build sustainable creative businesses.',
    posterUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'ATLAS',
    eventCode: 'GTH-DEMO-ATLAS-01',
    name: 'Future Forward: AI & Product Summit',
    category: 'technology',
    venue: 'Bengaluru International Exhibition Centre, Bengaluru',
    dateTime: '2027-01-23T09:00:00+05:30',
    ticketPrice: 89,
    totalSeats: 420,
    availableSeats: 390,
    description: 'A practical day of talks and workshops on applied AI, responsible product design, and the teams building what comes next.',
    posterUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'ATLAS',
    eventCode: 'GTH-DEMO-ATLAS-02',
    name: 'Open Source Builders Night',
    category: 'technology',
    venue: 'T-Hub, Hyderabad',
    dateTime: '2027-02-12T18:30:00+05:30',
    ticketPrice: 18,
    totalSeats: 180,
    availableSeats: 140,
    description: 'Meet maintainers, discover new developer tools, and join friendly lightning talks followed by a community showcase.',
    posterUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'ATLAS',
    eventCode: 'GTH-DEMO-ATLAS-03',
    name: 'Designing Tomorrow: Learning Lab',
    category: 'education',
    venue: 'India Habitat Centre, New Delhi',
    dateTime: '2027-03-06T09:30:00+05:30',
    ticketPrice: 28,
    totalSeats: 240,
    availableSeats: 201,
    description: 'Educators and learners explore creative classrooms, digital literacy, and project-based learning in an interactive workshop.',
    posterUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'ATLAS',
    eventCode: 'GTH-DEMO-ATLAS-04',
    name: 'Data for Good Community Forum',
    category: 'business',
    venue: 'The Leela Palace, Chennai',
    dateTime: '2027-04-24T10:00:00+05:30',
    ticketPrice: 36,
    totalSeats: 300,
    availableSeats: 246,
    description: 'A cross-disciplinary forum on using trustworthy data tools to make public services, research, and local communities stronger.',
    posterUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'ATLAS',
    eventCode: 'GTH-DEMO-ATLAS-05',
    name: 'Young Innovators Science Fair',
    category: 'education',
    venue: 'Science City, Kolkata',
    dateTime: '2027-06-05T10:00:00+05:30',
    ticketPrice: 12,
    totalSeats: 1100,
    availableSeats: 980,
    description: 'A full day of student-built experiments, robotics demonstrations, planetarium sessions, and hands-on science for families.',
    posterUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'PLAYFIELD',
    eventCode: 'GTH-DEMO-PLAYFIELD-01',
    name: 'Bengaluru City Half Marathon',
    category: 'sports',
    venue: 'Sree Kanteerava Stadium, Bengaluru',
    dateTime: '2027-02-28T06:00:00+05:30',
    ticketPrice: 24,
    totalSeats: 2400,
    availableSeats: 1720,
    description: 'Choose a 5K, 10K, or half-marathon route through the garden city, with hydration points and a lively finish village.',
    posterUrl: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'PLAYFIELD',
    eventCode: 'GTH-DEMO-PLAYFIELD-02',
    name: 'Coastal Surf & Skate Weekend',
    category: 'sports',
    venue: 'Covelong Point, Chennai',
    dateTime: '2027-03-27T08:00:00+05:30',
    ticketPrice: 32,
    totalSeats: 900,
    availableSeats: 745,
    description: 'A relaxed weekend of amateur surf heats, skate demos, beginner clinics, and live music beside the Bay of Bengal.',
    posterUrl: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'PLAYFIELD',
    eventCode: 'GTH-DEMO-PLAYFIELD-03',
    name: 'Mumbai Street Basketball Classic',
    category: 'sports',
    venue: 'Mahalaxmi Racecourse, Mumbai',
    dateTime: '2027-04-18T15:00:00+05:30',
    ticketPrice: 20,
    totalSeats: 650,
    availableSeats: 501,
    description: 'Fast-paced 3-on-3 games, music, food stalls, and a beginner skills court make this an energetic afternoon for every fan.',
    posterUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'PLAYFIELD',
    eventCode: 'GTH-DEMO-PLAYFIELD-04',
    name: 'City Cycle Social',
    category: 'entertainment',
    venue: 'Millennium Park, Kolkata',
    dateTime: '2027-05-09T07:00:00+05:30',
    ticketPrice: 10,
    totalSeats: 500,
    availableSeats: 372,
    description: 'A friendly guided city ride with two route lengths, a support crew, and a post-ride breakfast for all experience levels.',
    posterUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'PLAYFIELD',
    eventCode: 'GTH-DEMO-PLAYFIELD-05',
    name: 'Community Football Finals',
    category: 'sports',
    venue: 'Jawaharlal Nehru Stadium, Kochi',
    dateTime: '2027-06-19T17:30:00+05:30',
    ticketPrice: 16,
    totalSeats: 1200,
    availableSeats: 1108,
    description: 'Cheer on local league finalists in a family-friendly evening featuring youth showcases, supporter activities, and a trophy presentation.',
    posterUrl: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'CULTURE',
    eventCode: 'GTH-DEMO-CULTURE-01',
    name: 'The Grand Improv Showcase',
    category: 'entertainment',
    venue: 'The Habitat, Mumbai',
    dateTime: '2027-01-30T20:00:00+05:30',
    ticketPrice: 21,
    totalSeats: 310,
    availableSeats: 288,
    description: 'Quick-witted performers turn audience suggestions into a one-night-only comedy show, with a relaxed pre-show gathering.',
    posterUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'CULTURE',
    eventCode: 'GTH-DEMO-CULTURE-02',
    name: 'Classics Reimagined: A Stage Evening',
    category: 'theatre',
    venue: 'Ravindra Kalakshetra, Bengaluru',
    dateTime: '2027-03-14T18:00:00+05:30',
    ticketPrice: 34,
    totalSeats: 420,
    availableSeats: 351,
    description: 'A contemporary ensemble gives a much-loved classic a fresh perspective in an accessible performance with live music.',
    posterUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'CULTURE',
    eventCode: 'GTH-DEMO-CULTURE-03',
    name: 'Maker Mornings: Build & Play',
    category: 'education',
    venue: 'Nehru Science Centre, Mumbai',
    dateTime: '2027-04-04T10:30:00+05:30',
    ticketPrice: 14,
    totalSeats: 260,
    availableSeats: 198,
    description: 'A hands-on family workshop where young makers explore simple machines, creative coding, and playful design challenges.',
    posterUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'CULTURE',
    eventCode: 'GTH-DEMO-CULTURE-04',
    name: 'Founders & Future: Startup Forum',
    category: 'business',
    venue: 'Jio World Convention Centre, Mumbai',
    dateTime: '2027-05-15T10:00:00+05:30',
    ticketPrice: 125,
    totalSeats: 560,
    availableSeats: 417,
    description: 'A focused forum for founders and operators on sustainable growth, fundraising lessons, customer trust, and resilient teams.',
    posterUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=85'
  },
  {
    organizerKey: 'CULTURE',
    eventCode: 'GTH-DEMO-CULTURE-05',
    name: 'Kolkata Riverfront Arts Walk',
    category: 'entertainment',
    venue: 'Prinsep Ghat, Kolkata',
    dateTime: '2027-07-03T16:30:00+05:30',
    ticketPrice: 17,
    totalSeats: 340,
    availableSeats: 301,
    description: 'Discover local illustrators, craft makers, and acoustic performers on a relaxed guided walk along the historic riverfront.',
    posterUrl: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=85'
  }
] as const;

function databaseIdentity(uri: string) {
  const parsed = new URL(uri);
  return `${parsed.host.toLowerCase()}${parsed.pathname.replace(/\/+$/, '')}`;
}

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Sample organizers and events can only be seeded outside production.');
  }
  const uri = process.env.MONGODB_URI_DEVELOPMENT;
  if (!uri) throw new Error('Set MONGODB_URI_DEVELOPMENT to a separate development database before seeding.');
  const samplePassword = process.env.SAMPLE_ORGANIZER_PASSWORD;
  if (!samplePassword || samplePassword.length < 8 || !/[A-Za-z]/.test(samplePassword) || !/[0-9]/.test(samplePassword)) {
    throw new Error('Set SAMPLE_ORGANIZER_PASSWORD to a local password with at least 8 characters, including a letter and a number.');
  }
  if (process.env.MONGODB_URI && databaseIdentity(uri) === databaseIdentity(process.env.MONGODB_URI)) {
    throw new Error('MONGODB_URI_DEVELOPMENT must point to a database separate from MONGODB_URI.');
  }
  const databaseName = new URL(uri).pathname.replace(/^\/|\/$/g, '');
  if (!/(^|[-_])dev(elopment)?$/i.test(databaseName)) {
    throw new Error('The development database name must end in "dev" or "development".');
  }

  await mongoose.connect(uri);
  const emails = organizers.map((organizer) => organizer.email);
  const existingOrganizers = await Organizer.find({ email: { $in: emails } });
  const organizerByEmail = new Map(existingOrganizers.map((organizer) => [organizer.email, organizer]));
  for (const organizer of organizers) {
    const existing = organizerByEmail.get(organizer.email);
    if (existing && existing.description !== `Development sample organizer ${organizer.key}.`) {
      throw new Error(`The reserved sample organizer account ${organizer.email} belongs to an existing account.`);
    }
  }

  const organizerByKey = new Map(organizers.map((organizer) => [organizer.key, organizer]));
  const eventByCode = new Map<string, typeof sampleEvents[number]>(
    sampleEvents.map((event): [string, typeof sampleEvents[number]] => [event.eventCode, event])
  );
  const codes = sampleEvents.map((event) => event.eventCode);
  const existingEvents = await Event.find({ eventCode: { $in: codes } }).select('eventCode organizerId').lean();
  for (const event of existingEvents) {
    const seedDefinition = eventByCode.get(event.eventCode);
    const ownerDefinition = seedDefinition && organizers.find((organizer) => organizer.key === seedDefinition.organizerKey);
    const owner = ownerDefinition && organizerByEmail.get(ownerDefinition.email);
    if (!owner || !event.organizerId?.equals(owner._id)) {
      throw new Error(`Sample event code ${event.eventCode} is already used by an event this seed does not own.`);
    }
  }

  const newAccounts = organizers.filter((organizer) => !organizerByEmail.has(organizer.email));
  const passwordHash = newAccounts.length ? await bcrypt.hash(samplePassword, 12) : '';
  let createdOrganizers = 0;
  for (const details of organizers) {
    let organizer = organizerByEmail.get(details.email);
    if (!organizer) {
      organizer = await Organizer.create({
        name: details.name,
        organizationName: details.organizationName,
        email: details.email,
        phone: details.phone,
        passwordHash,
        description: `Development sample organizer ${details.key}.`,
        status: 'approved'
      });
      organizerByEmail.set(details.email, organizer);
      createdOrganizers += 1;
    } else if (organizer.status !== 'approved') {
      organizer.status = 'approved';
      await organizer.save();
    }
  }

  const existingCodes = new Set<string>(existingEvents.map((event) => event.eventCode));
  const missingEvents = sampleEvents.filter((event) => !existingCodes.has(event.eventCode));
  const eventDocuments = missingEvents.map((event) => {
    const ownerDetails = organizerByKey.get(event.organizerKey);
    const owner = ownerDetails && organizerByEmail.get(ownerDetails.email);
    if (!owner) throw new Error(`Sample organizer ${event.organizerKey} was not created.`);
    return {
      ...event,
      dateTime: new Date(event.dateTime),
      organizerId: owner._id
    };
  });
  if (eventDocuments.length) await Event.insertMany(eventDocuments);

  console.log(`Sample seed complete: ${createdOrganizers} organizers created, ${missingEvents.length} events created; existing records were left unchanged.`);
  console.log(`Sample organizer emails: ${emails.join(', ')}`);
  if (newAccounts.length) {
    console.log(`New accounts: ${newAccounts.map((organizer) => organizer.email).join(', ')}`);
    console.log('New accounts use the password configured in SAMPLE_ORGANIZER_PASSWORD.');
  }
  else console.log('Existing sample account passwords were not changed.');
}

seed()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown seed error.';
    console.error(`Unable to seed sample data: ${message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[database URL redacted]')}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
