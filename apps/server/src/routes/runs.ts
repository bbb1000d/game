import type { FastifyPluginAsync } from 'fastify';
import { prisma } from '../prisma.js';
import { z } from 'zod';

const createRunSchema = z.object({
  characterId: z.string(),
  tier: z.number().int().min(1).max(5),
});

const completeRunSchema = z.object({
  outcome: z.enum(['success', 'failure']),
  bossId: z.string(),
  metrics: z.record(z.any()).optional(),
});

export const runRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.post('/runs', async (request, reply) => {
    const payload = createRunSchema.parse(request.body);

    const character = await prisma.character.findFirst({
      where: { id: payload.characterId, userId: request.user!.userId },
    });

    if (!character) {
      return reply.code(404).send({ message: 'Character not found' });
    }

    const seed = `${Date.now()}-${Math.random()}`;

    const run = await prisma.dungeonRun.create({
      data: {
        characterId: character.id,
        tier: payload.tier,
        seed,
        outcome: 'in-progress',
        metricsJson: {},
      },
    });

    reply.code(201).send(run);
  });

  app.post('/runs/:id/complete', async (request, reply) => {
    const params = z.object({ id: z.string() }).parse(request.params);
    const payload = completeRunSchema.parse(request.body);

    const run = await prisma.dungeonRun.findFirst({
      where: { id: params.id, character: { userId: request.user!.userId } },
    });

    if (!run) {
      return reply.code(404).send({ message: 'Run not found' });
    }

    const boss = await prisma.boss.findUnique({ where: { id: payload.bossId } });
    if (!boss) {
      return reply.code(400).send({ message: 'Unknown boss' });
    }

    const updated = await prisma.dungeonRun.update({
      where: { id: run.id },
      data: {
        outcome: payload.outcome,
        bossId: boss.id,
        completedAt: new Date(),
        metricsJson: payload.metrics ?? {},
      },
    });

    if (payload.outcome === 'success') {
      await prisma.unlock.upsert({
        where: {
          characterId_key: {
            characterId: run.characterId,
            key: boss.unlockKey,
          },
        },
        create: {
          characterId: run.characterId,
          key: boss.unlockKey,
          valueJson: { grantedAt: new Date().toISOString() },
        },
        update: {
          valueJson: { grantedAt: new Date().toISOString() },
        },
      });
    }

    reply.send(updated);
  });
};
