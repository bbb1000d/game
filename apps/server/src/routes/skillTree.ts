import type { FastifyPluginAsync } from 'fastify';
import { prisma } from '../prisma.js';
import { z } from 'zod';
import { skillTreeContent } from '@rogue/shared';

const allocationSchema = z.object({
  nodeId: z.string(),
  rank: z.number().int().min(0),
});

export const skillTreeRoutes: FastifyPluginAsync = async (app) => {
  app.get('/skill-tree', async (_request, reply) => {
    reply.send({ nodes: skillTreeContent.skillNodes });
  });

  app.post('/characters/:id/skills/allocate', { preHandler: app.authenticate }, async (request, reply) => {
    const params = z.object({ id: z.string() }).parse(request.params);
    const payload = allocationSchema.parse(request.body);

    const character = await prisma.character.findFirst({
      where: { id: params.id, userId: request.user!.userId },
      include: {
        allocations: true,
        unlocks: true,
      },
    });

    if (!character) {
      return reply.code(404).send({ message: 'Character not found' });
    }

    const node = skillTreeContent.skillNodes.find((n) => n.id === payload.nodeId);
    if (!node) {
      return reply.code(400).send({ message: 'Unknown node' });
    }

    const unlocks = new Set(character.unlocks.map((unlock) => unlock.key));
    if (node.gateKey && !unlocks.has(node.gateKey)) {
      return reply.code(400).send({ message: 'Gate not unlocked' });
    }

    const requirementsMet = node.requires.every((req) => {
      const requiredNode = character.allocations.find((allocation) => allocation.nodeId === req.nodeId);
      return requiredNode && requiredNode.rank >= req.rank;
    });

    if (!requirementsMet) {
      return reply.code(400).send({ message: 'Requirements not met' });
    }

    if (payload.rank > node.maxRank) {
      return reply.code(400).send({ message: 'Rank exceeds max' });
    }

    const result = await prisma.skillAllocation.upsert({
      where: {
        characterId_nodeId: {
          characterId: character.id,
          nodeId: node.id,
        },
      },
      create: {
        characterId: character.id,
        nodeId: node.id,
        rank: payload.rank,
      },
      update: {
        rank: payload.rank,
      },
    });

    reply.send(result);
  });
};
