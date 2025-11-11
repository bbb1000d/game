import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import './hud.css';

export const HUD = () => {
  const { data } = useQuery(['skill-tree'], () => api.get('/skill-tree').then((res) => res.data));

  return (
    <div className="hud">
      <div className="hud-section">
        <h2>Objectives</h2>
        <ul>
          <li>Clear rooms</li>
          <li>Defeat boss</li>
          <li>Extract alive</li>
        </ul>
      </div>
      <div className="hud-section">
        <h2>Skill Highlights</h2>
        <p>{data?.nodes?.length ?? 0} nodes available.</p>
      </div>
    </div>
  );
};
