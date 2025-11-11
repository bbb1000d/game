import fastifyPlugin from 'fastify-plugin';
import fastifyCookie from '@fastify/cookie';
import type { FastifyPluginAsync } from 'fastify';
import { getEnv } from './env.js';
import jwt from 'jsonwebtoken';

const TOKEN_NAME = 'rt_session';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

type TokenPayload = {
  userId: string;
  sessionId: string;
};

export const signToken = (payload: TokenPayload): string => {
  const { JWT_SECRET } = getEnv();
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL_SECONDS });
};

export const verifyToken = (token: string): TokenPayload | null => {
  try {
    const { JWT_SECRET } = getEnv();
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (err) {
    return null;
  }
};

export const authPlugin: FastifyPluginAsync = fastifyPlugin(async (app) => {
  const env = getEnv();
  await app.register(fastifyCookie, {
    secret: env.JWT_SECRET,
  });

  app.decorate('authenticate', async (request: any, reply: any) => {
    const token = request.cookies[TOKEN_NAME];
    if (!token) {
      reply.code(401).send({ message: 'Unauthorized' });
      return;
    }
    const payload = verifyToken(token);
    if (!payload) {
      reply.code(401).send({ message: 'Unauthorized' });
      return;
    }
    request.user = payload;
  });

  app.decorate('setAuthCookie', (reply: any, payload: TokenPayload) => {
    const token = signToken(payload);
    reply.setCookie(TOKEN_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
      maxAge: TOKEN_TTL_SECONDS,
      domain: env.COOKIE_DOMAIN,
    });
  });

  app.decorate('clearAuthCookie', (reply: any) => {
    reply.clearCookie(TOKEN_NAME, { path: '/' });
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: any, reply: any) => Promise<void>;
    setAuthCookie: (reply: any, payload: TokenPayload) => void;
    clearAuthCookie: (reply: any) => void;
  }

  interface FastifyRequest {
    user?: TokenPayload;
  }
}
