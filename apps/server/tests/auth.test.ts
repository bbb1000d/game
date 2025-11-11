import { buildServer } from '../src/index.js';
import { prisma } from '../src/prisma.js';
import request from 'supertest';

const hasDatabase = Boolean(process.env.DATABASE_URL);

(hasDatabase ? describe : describe.skip)('Auth routes', () => {
  beforeAll(async () => {
    await prisma.$connect();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('registers and returns session cookie', async () => {
    const app = buildServer();
    const response = await request(app.server)
      .post('/auth/register')
      .send({ email: 'test@example.com', password: 'password123' })
      .expect(200);

    expect(response.body.email).toBe('test@example.com');
    expect(response.headers['set-cookie']).toBeDefined();
  });
});
