import Fastify from 'fastify';
import cors from '@fastify/cors';
import { getEnv } from './env.js';
import { authPlugin } from './auth.js';
import { authRoutes } from './routes/auth.js';
import { characterRoutes } from './routes/characters.js';
import { skillTreeRoutes } from './routes/skillTree.js';
import { runRoutes } from './routes/runs.js';
import { fileURLToPath } from 'url';

const buildServer = () => {
  const app = Fastify({ logger: true });

  app.register(cors, {
    origin: true,
    credentials: true,
  });

  app.register(authPlugin);
  app.register(authRoutes);
  app.register(characterRoutes);
  app.register(skillTreeRoutes);
  app.register(runRoutes);

  app.get('/healthz', async () => ({ status: 'ok' }));

  return app;
};

const main = async () => {
  const env = getEnv();
  const app = buildServer();
  try {
    await app.listen({ port: 3001, host: '0.0.0.0' });
    app.log.info('API listening on 3001');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

const isMain = () => {
  const modulePath = fileURLToPath(import.meta.url);
  return process.argv[1] === modulePath;
};

if (isMain()) {
  main();
}

export type ServerInstance = ReturnType<typeof buildServer>;
export { buildServer };
