import dotenv from 'dotenv';

dotenv.config();

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/event_booking_test';
