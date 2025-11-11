import { PrismaClient } from '@prisma/client';
import { skillTreeContent } from '@rogue/shared';

const prisma = new PrismaClient();

async function main() {
  await prisma.skillNode.deleteMany();
  await prisma.boss.deleteMany();

  await prisma.boss.createMany({
    data: [
      { id: 'ember-colossus', key: 'Ember Colossus', name: 'Ember Colossus', unlockKey: 'Molten Core' },
      { id: 'frost-matriarch', key: 'Frost Matriarch', name: 'Frost Matriarch', unlockKey: 'Glacier Heart' },
      { id: 'storm-warden', key: 'Storm Warden', name: 'Storm Warden', unlockKey: 'Capacitor Spine' },
      { id: 'clockwork-tyrant', key: 'Clockwork Tyrant', name: 'Clockwork Tyrant', unlockKey: 'Temporal Key' },
      { id: 'hive-sovereign', key: 'Hive Sovereign', name: 'Hive Sovereign', unlockKey: 'Royal Jelly' },
      { id: 'null-seraph', key: 'Null Seraph', name: 'Null Seraph', unlockKey: 'Void Feather' },
    ],
  });

  await prisma.skillNode.createMany({
    data: skillTreeContent.skillNodes.map((node) => ({
      id: node.id,
      key: node.key,
      path: node.path,
      maxRank: node.maxRank,
      description: node.description,
      requiresJson: node.requires,
      synergiesJson: node.synergies ?? [],
    })),
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
