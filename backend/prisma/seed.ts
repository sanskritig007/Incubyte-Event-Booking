import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SEED_EVENTS = [
  {
    eventCode: 'CONCERT-JOON',
    name: 'JOON Live Music Night',
    venue: 'Moksh Courtyard, New Delhi',
    category: 'concert',
    dateTime: new Date('2027-01-17T19:30:00.000Z'),
    ticketPrice: 799,
    seatsAvailable: 120,
  },
  {
    eventCode: 'CONCERT-POP',
    name: 'The Weeknd: Popular Night',
    venue: 'DY Patil Stadium, Mumbai',
    category: 'concert',
    dateTime: new Date('2027-02-05T20:00:00.000Z'),
    ticketPrice: 2499,
    seatsAvailable: 250,
  },
  {
    eventCode: 'CONCERT-SYNC',
    name: 'SYNC Sundays Live',
    venue: 'V Club Arena, Bengaluru',
    category: 'concert',
    dateTime: new Date('2027-02-23T21:00:00.000Z'),
    ticketPrice: 1299,
    seatsAvailable: 90,
  },
  {
    eventCode: 'CONCERT-BOLLY',
    name: 'Bollywood Night ft. Amit Saxena',
    venue: 'SLN Terminus, Hyderabad',
    category: 'concert',
    dateTime: new Date('2027-03-20T20:00:00.000Z'),
    ticketPrice: 999,
    seatsAvailable: 150,
  },
  {
    eventCode: 'CONF-TEDX',
    name: 'TEDx Innovation Talks',
    venue: 'NCPA Auditorium, Mumbai',
    category: 'conference',
    dateTime: new Date('2027-01-28T10:00:00.000Z'),
    ticketPrice: 1499,
    seatsAvailable: 180,
  },
  {
    eventCode: 'CONF-CAP',
    name: 'Capital Leadership Summit',
    venue: 'Yashobhoomi Convention Centre, Delhi',
    category: 'conference',
    dateTime: new Date('2027-03-12T09:30:00.000Z'),
    ticketPrice: 2999,
    seatsAvailable: 200,
  },
  {
    eventCode: 'SPORT-KUIA',
    name: 'KUIA 2027 Athletics Meet',
    venue: 'Jawaharlal Nehru Stadium, Delhi',
    category: 'sports',
    dateTime: new Date('2027-02-14T16:30:00.000Z'),
    ticketPrice: 499,
    seatsAvailable: 300,
  },
  {
    eventCode: 'SPORT-BADM',
    name: 'Pro Badminton Championship',
    venue: 'Siri Fort Sports Complex, Delhi',
    category: 'sports',
    dateTime: new Date('2027-03-08T17:00:00.000Z'),
    ticketPrice: 699,
    seatsAvailable: 85,
  },
];

async function main() {
  for (const event of SEED_EVENTS) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: event,
      create: event,
    });
  }

  console.log(`Seeded ${SEED_EVENTS.length} upcoming events.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
