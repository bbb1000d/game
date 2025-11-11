import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useMemo } from 'react';
import type { SkillNode } from '@rogue/shared';
import './skill-tree.css';

const NodeCard = ({ node }: { node: SkillNode }) => (
  <div className="skill-node" data-path={node.path.toLowerCase()}>
    <h3>{node.key}</h3>
    <p>{node.description}</p>
    <p className="meta">Max Rank: {node.maxRank}</p>
    {node.gateKey ? <p className="meta">Requires: {node.gateKey}</p> : null}
  </div>
);

export const SkillTree = () => {
  const { data, isLoading } = useQuery(['skill-tree'], () => api.get('/skill-tree').then((res) => res.data));

  const grouped = useMemo(() => {
    const groups: Record<string, SkillNode[]> = {};
    for (const node of data?.nodes ?? []) {
      groups[node.path] = groups[node.path] ?? [];
      groups[node.path].push(node);
    }
    return groups;
  }, [data]);

  if (isLoading) {
    return <div>Loading skill tree…</div>;
  }

  return (
    <div className="skill-tree">
      {Object.entries(grouped).map(([path, nodes]) => (
        <section key={path}>
          <header>
            <h2>{path}</h2>
          </header>
          <div className="skill-track">
            {nodes.map((node) => (
              <NodeCard key={node.id} node={node} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
