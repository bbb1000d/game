import type { FastifyPluginAsync } from 'fastify';
import { prisma } from '../prisma.js';
import { z } from 'zod';

const createCharacterSchema = z.object({
  name: z.string().min(3),
});

export const characterRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', app.authenticate);

  app.post('/characters', async (request, reply) => {
    const { name } = createCharacterSchema.parse(request.body);
    const userId = request.user!.userId;

    const character = await prisma.character.create({
      data: {
        userId,
        name,
        statsJson: {
          hp: 100,
          shield: 50,
          stamina: 100,
          moveSpeed: 1,
          fireRate: 1,
          reload: 1,
          critChance: 0.1,
          critDamage: 1.5,
          firePower: 0,
          icePower: 0,
          voltPower: 0,
          dashCharges: 1,
          cdr: 0,
        },
      },
    });

    reply.code(201).send(character);
  });

  app.get('/characters/:id', async (request, reply) => {
    const params = z.object({ id: z.string() }).parse(request.params);
    const character = await prisma.character.findFirst({
      where: { id: params.id, userId: request.user!.userId },
      include: {
        allocations: true,
        inventory: true,
        runs: { take: 10, orderBy: { startedAt: 'desc' } },
      },
    });

    if (!character) {
      return reply.code(404).send({ message: 'Character not found' });
    }

    reply.send(character);
  });
};
