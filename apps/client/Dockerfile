FROM node:20-alpine AS base
WORKDIR /app
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY apps/client/package.json apps/client/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm --filter @rogue/shared build && pnpm --filter @rogue/client build

FROM node:20-alpine
WORKDIR /app
COPY --from=base /app .
ENV NODE_ENV=production
CMD ["pnpm", "--filter", "@rogue/client", "preview", "--host", "0.0.0.0", "--port", "5173"]
