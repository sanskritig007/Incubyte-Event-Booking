import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/db';

describe('Events API (/api/events)', () => {
  let userToken: string;
  let adminToken: string;

  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  beforeAll(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@events.test',
      password: 'password123',
    });
    userToken = userRes.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin@events.test',
      password: 'password123',
    });

    await prisma.user.update({
      where: { email: 'admin@events.test' },
      data: { role: 'ADMIN' },
    });

    const adminLoginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@events.test',
      password: 'password123',
    });
    adminToken = adminLoginRes.body.token;
  });

  afterAll(async () => {
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('Authentication & Authorization', () => {
    it('returns 401 when accessing events without a token', async () => {
      const getRes = await request(app).get('/api/events');
      const postRes = await request(app).post('/api/events').send({});

      expect(getRes.status).toBe(401);
      expect(postRes.status).toBe(401);
    });

    it('returns 403 when a non-admin user tries to create, update, or delete an event', async () => {
      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-403',
          name: 'Blocked Event',
          venue: 'Delhi',
          category: 'concert',
          dateTime: futureDate,
          ticketPrice: 500,
          seatsAvailable: 100,
        });

      const updateRes = await request(app)
        .put('/api/events/non-existent-id')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Updated' });

      const deleteRes = await request(app)
        .delete('/api/events/non-existent-id')
        .set('Authorization', `Bearer ${userToken}`);

      expect(createRes.status).toBe(403);
      expect(updateRes.status).toBe(403);
      expect(deleteRes.status).toBe(403);
    });
  });

  describe('POST /api/events', () => {
    it('allows admin to create a new event and returns 201', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CONF-2026',
          name: 'Tech Summit 2026',
          venue: 'Bangalore',
          category: 'conference',
          dateTime: futureDate,
          ticketPrice: 1500,
          seatsAvailable: 200,
        });

      expect(response.status).toBe(201);
      expect(response.body.event).toMatchObject({
        eventCode: 'CONF-2026',
        name: 'Tech Summit 2026',
        venue: 'Bangalore',
        category: 'conference',
        ticketPrice: 1500,
        seatsAvailable: 200,
      });
      expect(response.body.event).toHaveProperty('id');
    });

    it('returns 409 when creating an event with a duplicate eventCode', async () => {
      const payload = {
        eventCode: 'DUP-001',
        name: 'First Show',
        venue: 'Mumbai',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 800,
        seatsAvailable: 50,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const duplicateRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Second Show' });

      expect(duplicateRes.status).toBe(409);
      expect(duplicateRes.body).toHaveProperty('message');
    });

    it('returns 400 for invalid event fields (negative price or seats)', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-001',
          name: '',
          venue: 'Pune',
          category: 'sports',
          dateTime: futureDate,
          ticketPrice: -100,
          seatsAvailable: 0,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming events (excludes past events) for an authenticated user', async () => {
      await prisma.event.create({
        data: {
          eventCode: 'PAST-001',
          name: 'Past Event',
          venue: 'Delhi',
          category: 'concert',
          dateTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
          ticketPrice: 500,
          seatsAvailable: 10,
        },
      });

      const response = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.events)).toBe(true);
      expect(response.body.events.length).toBeGreaterThanOrEqual(1);
      expect(response.body.events.some((e: { eventCode: string }) => e.eventCode === 'PAST-001')).toBe(false);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('allows admin to update an existing event', async () => {
      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-001',
          name: 'Old Name',
          venue: 'Jaipur',
          category: 'theatre',
          dateTime: futureDate,
          ticketPrice: 400,
          seatsAvailable: 60,
        });

      const eventId = createRes.body.event.id;

      const updateRes = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Theatre Show',
          ticketPrice: 650,
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.event).toMatchObject({
        id: eventId,
        name: 'Updated Theatre Show',
        ticketPrice: 650,
      });
    });

    it('returns 409 when updating eventCode to one that already exists', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EXISTING-CODE',
          name: 'Existing Event',
          venue: 'Goa',
          category: 'concert',
          dateTime: futureDate,
          ticketPrice: 500,
          seatsAvailable: 40,
        });

      const secondRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'TARGET-CODE',
          name: 'Target Event',
          venue: 'Goa',
          category: 'concert',
          dateTime: futureDate,
          ticketPrice: 500,
          seatsAvailable: 40,
        });

      const updateRes = await request(app)
        .put(`/api/events/${secondRes.body.event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EXISTING-CODE' });

      expect(updateRes.status).toBe(409);
    });

    it('returns 404 when updating a non-existent event', async () => {
      const response = await request(app)
        .put('/api/events/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Ghost Event' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows admin to delete an existing event', async () => {
      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DEL-001',
          name: 'Event To Delete',
          venue: 'Chennai',
          category: 'sports',
          dateTime: futureDate,
          ticketPrice: 300,
          seatsAvailable: 30,
        });

      const deleteRes = await request(app)
        .delete(`/api/events/${createRes.body.event.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(deleteRes.status).toBe(200);
    });

    it('returns 404 when deleting a non-existent event', async () => {
      const response = await request(app)
        .delete('/api/events/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });
});
