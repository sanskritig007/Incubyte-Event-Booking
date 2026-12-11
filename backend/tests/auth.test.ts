import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/db';

describe('Auth API (/api/auth)', () => {
  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });
  const testUser = {
    name: 'Sanskriti Goswami',
    email: `test-${Date.now()}@example.com`,
    password: 'password123',
  };

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns 201 with user and token (without password)', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toMatchObject({
        name: testUser.name,
        email: testUser.email,
        role: 'USER',
      });
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('returns 409 when registering with an already existing email', async () => {
      const duplicateEmail = `dup-${Date.now()}@example.com`;

      await request(app).post('/api/auth/register').send({
        name: 'First User',
        email: duplicateEmail,
        password: 'password123',
      });

      const response = await request(app).post('/api/auth/register').send({
        name: 'Second User',
        email: duplicateEmail,
        password: 'password123',
      });

      expect(response.status).toBe(409);
      expect(response.body).toHaveProperty('message');
    });

    it('returns 400 when required fields are missing or invalid', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: '123',
      });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in an existing user and returns 200 with user and token', async () => {
      const loginUser = {
        name: 'Login User',
        email: `login-${Date.now()}@example.com`,
        password: 'password123',
      };

      await request(app).post('/api/auth/register').send(loginUser);

      const response = await request(app).post('/api/auth/login').send({
        email: loginUser.email,
        password: loginUser.password,
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.email).toBe(loginUser.email);
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('returns 401 for wrong password', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: testUser.email,
        password: 'wrongpassword',
      });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message');
    });

    it('returns 401 for non-existent email', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message');
    });
  });
});
