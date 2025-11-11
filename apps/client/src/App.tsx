import { Stage } from '@pixi/react';
import { Suspense, useEffect } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { useSessionStore } from './state/session';
import { useQuery } from '@tanstack/react-query';
import { api } from './lib/api';
import { HUD } from './components/HUD';
import { SkillTree } from './components/SkillTree';
import { GameCanvas } from './components/GameCanvas';

const Dashboard = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery(['me'], () => api.get('/me').then((res) => res.data), {
    retry: false,
  });

  useEffect(() => {
    if (data?.characters?.length) {
      navigate(`/characters/${data.characters[0].id}`);
    }
  }, [data, navigate]);

  if (isLoading) {
    return <div className="screen">Loading profile…</div>;
  }

  if (isError) {
    return (
      <div className="screen">
        <h1>Rogue Tier</h1>
        <p>Log in or register to start your run.</p>
      </div>
    );
  }

  return (
    <div className="screen">
      <h1>Rogue Tier</h1>
      <p>Create a character to begin your descent.</p>
    </div>
  );
};

const CharacterScreen = () => {
  return (
    <div className="screen">
      <div className="game-shell">
        <div className="game-stage">
          <Stage width={960} height={540} options={{ backgroundColor: 0x0c0f1a }}>
            <Suspense fallback={null}>
              <GameCanvas />
            </Suspense>
          </Stage>
        </div>
        <HUD />
      </div>
    </div>
  );
};

const SkillTreeScreen = () => (
  <div className="screen">
    <SkillTree />
  </div>
);

const App = () => {
  const bootstrap = useSessionStore((state) => state.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/characters/:id" element={<CharacterScreen />} />
      <Route path="/skills" element={<SkillTreeScreen />} />
    </Routes>
  );
};

export default App;
