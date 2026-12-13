import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/db';

describe('Bookings & Seats API (/api/events/:id)', () => {
  let userToken: string;
  let adminToken: string;
  let upcomingEventId: string;
  let pastEventId: string;

  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

  beforeAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Booking User',
      email: 'user@bookings.test',
      password: 'password123',
    });
    userToken = userRes.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Booking Admin',
      email: 'admin@bookings.test',
      password: 'password123',
    });

    await prisma.user.update({
      where: { email: 'admin@bookings.test' },
      data: { role: 'ADMIN' },
    });

    const adminLoginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@bookings.test',
      password: 'password123',
    });
    adminToken = adminLoginRes.body.token;

    const upcomingEvent = await prisma.event.create({
      data: {
        eventCode: 'BOOK-100',
        name: 'Vibora Live Concert',
        venue: 'Mumbai Arena',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 500,
        seatsAvailable: 10,
      },
    });
    upcomingEventId = upcomingEvent.id;

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: 'PAST-100',
        name: 'Ended Concert',
        venue: 'Delhi',
        category: 'concert',
        dateTime: pastDate,
        ticketPrice: 500,
        seatsAvailable: 10,
      },
    });
    pastEventId = pastEvent.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/events/:id/book', () => {
    it('returns 401 when unauthenticated', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .send({ tickets: 1 });

      expect(res.status).toBe(401);
    });

    it('books tickets, calculates totalPrice, and decreases seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        eventId: upcomingEventId,
        tickets: 3,
        totalPrice: 1500,
        status: 'CONFIRMED',
      });
      expect(res.body.booking).toHaveProperty('id');
      expect(res.body.booking).toHaveProperty('bookedAt');

      const updatedEvent = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(updatedEvent?.seatsAvailable).toBe(7);
    });

    it('rejects non-integer or < 1 ticket counts without changing seats', async () => {
      const zeroRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 0 });

      const decimalRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1.5 });

      expect(zeroRes.status).toBe(400);
      expect(decimalRes.status).toBe(400);

      const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(event?.seatsAvailable).toBe(7);
    });

    it('rejects booking when requested tickets exceed seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 20 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');

      const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(event?.seatsAvailable).toBe(7);
    });

    it('rejects booking a past event', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
    });

    it('returns 404 for a non-existent event', async () => {
      const res = await request(app)
        .post('/api/events/00000000-0000-0000-0000-000000000000/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(404);
    });

    it('prevents overselling during simultaneous concurrent bookings', async () => {
      const concurrentEvent = await prisma.event.create({
        data: {
          eventCode: 'CONC-100',
          name: 'Limited Seats Show',
          venue: 'Mumbai',
          category: 'concert',
          dateTime: futureDate,
          ticketPrice: 500,
          seatsAvailable: 4,
        },
      });

      const [res1, res2] = await Promise.all([
        request(app)
          .post(`/api/events/${concurrentEvent.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 3 }),
        request(app)
          .post(`/api/events/${concurrentEvent.id}/book`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ tickets: 3 }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 400]);

      const updated = await prisma.event.findUnique({ where: { id: concurrentEvent.id } });
      expect(updated?.seatsAvailable).toBe(1);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('returns 403 when a non-admin user tries to add seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 10 });

      expect(res.status).toBe(403);
    });

    it('allows admin to add seats to an event', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.event.seatsAvailable).toBe(57);
    });

    it('returns 400 for invalid seat count', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: -5 });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    let myBookingId: string;

    it('returns 401 when fetching bookings without a token', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });

    it('returns only the logged-in user bookings with event details', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      myBookingId = bookRes.body.booking.id;

      // Admin also books 1 ticket (should NOT appear in user's /me)
      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ tickets: 1 });

      const meRes = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(meRes.status).toBe(200);
      expect(Array.isArray(meRes.body.bookings)).toBe(true);
      expect(meRes.body.bookings.length).toBeGreaterThanOrEqual(2);
      expect(meRes.body.bookings[0]).toHaveProperty('event');
      expect(meRes.body.bookings.every((b: { userId: string }) => b.userId === bookRes.body.booking.userId)).toBe(true);
    });

    it('returns 403 when another user tries to cancel a booking', async () => {
      const res = await request(app)
        .post(`/api/bookings/${myBookingId}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(403);
    });

    it('returns 404 when cancelling a non-existent booking', async () => {
      const res = await request(app)
        .post('/api/bookings/00000000-0000-0000-0000-000000000000/cancel')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(404);
    });

    it('cancels a booking, restores seatsAvailable, and rejects cancelling twice', async () => {
      const beforeEvent = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      const seatsBefore = beforeEvent!.seatsAvailable;

      const cancelRes = await request(app)
        .post(`/api/bookings/${myBookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('CANCELLED');

      const afterEvent = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(afterEvent!.seatsAvailable).toBe(seatsBefore + 2);

      const secondCancelRes = await request(app)
        .post(`/api/bookings/${myBookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(secondCancelRes.status).toBe(400);
    });

    it('rejects cancelling a booking after the event has already started', async () => {
      const userRecord = await prisma.user.findUnique({ where: { email: 'user@bookings.test' } });
      const pastBooking = await prisma.booking.create({
        data: {
          userId: userRecord!.id,
          eventId: pastEventId,
          tickets: 1,
          totalPrice: 500,
          status: 'CONFIRMED',
        },
      });

      const res = await request(app)
        .post(`/api/bookings/${pastBooking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
    });
  });
});
