import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SkillTree } from '../SkillTree';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

const server = setupServer(
  rest.get('/api/skill-tree', (_req, res, ctx) => {
    return res(
      ctx.json({
        nodes: [
          {
            id: 'test',
            key: 'Test Node',
            path: 'Offense',
            maxRank: 3,
            description: 'Testing',
            requires: [],
            perRank: {},
          },
        ],
      }),
    );
  }),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('SkillTree', () => {
  it('renders nodes from API', async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <SkillTree />
      </QueryClientProvider>,
    );

    const node = await screen.findByText('Test Node');
    expect(node).toBeInTheDocument();
  });
});
