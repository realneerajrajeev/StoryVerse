import React from 'react';
import { LandingScreen } from './pages/LandingScreen';
import { LobbyScreen } from './pages/LobbyScreen';
import { SoloEntryScreen } from './pages/SoloEntryScreen';
import { useNavigationStore } from './store/useNavigationStore';

export const App: React.FC = () => {
  const activeScreen = useNavigationStore((state) => state.activeScreen);

  if (activeScreen === 'lobby') {
    return <LobbyScreen />;
  }
  if (activeScreen === 'solo-1v1') {
    return <SoloEntryScreen />;
  }
  return <LandingScreen />;
};

export default App;
