import type { FastifyPluginAsync } from 'fastify';
import { prisma } from '../prisma.js';
import { z } from 'zod';
import argon2 from 'argon2';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/auth/register', async (request, reply) => {
    const { email, password } = credentialsSchema.parse(request.body);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return reply.code(400).send({ message: 'Email already registered' });
    }

    const passwordHash = await argon2.hash(password);
    const user = await prisma.user.create({ data: { email, passwordHash } });
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      },
    });

    app.setAuthCookie(reply, { userId: user.id, sessionId: session.id });
    return reply.send({ id: user.id, email: user.email });
  });

  app.post('/auth/login', async (request, reply) => {
    const { email, password } = credentialsSchema.parse(request.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return reply.code(401).send({ message: 'Invalid credentials' });
    }
    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) {
      return reply.code(401).send({ message: 'Invalid credentials' });
    }

    const session = await prisma.session.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      },
    });

    app.setAuthCookie(reply, { userId: user.id, sessionId: session.id });
    return reply.send({ id: user.id, email: user.email });
  });

  app.post('/auth/logout', { preHandler: app.authenticate }, async (request, reply) => {
    const sessionId = request.user!.sessionId;
    await prisma.session.delete({ where: { id: sessionId } }).catch(() => undefined);
    app.clearAuthCookie(reply);
    reply.send({ success: true });
  });

  app.get('/me', { preHandler: app.authenticate }, async (request, reply) => {
    const user = await prisma.user.findUnique({
      where: { id: request.user!.userId },
      include: {
        characters: {
          select: { id: true, name: true, level: true, xp: true },
        },
      },
    });
    if (!user) {
      return reply.code(404).send({ message: 'User not found' });
    }
    reply.send({
      id: user.id,
      email: user.email,
      characters: user.characters,
    });
  });
};
