import React from 'react';
import { GameplayScreen } from './pages/GameplayScreen';
import { LandingScreen } from './pages/LandingScreen';
import { LobbyScreen } from './pages/LobbyScreen';
import { ResultsScreen } from './pages/ResultsScreen';
import { SoloEntryScreen } from './pages/SoloEntryScreen';
import { VotingScreen } from './pages/VotingScreen';
import { useNavigationStore } from './store/useNavigationStore';

export const App: React.FC = () => {
  const activeScreen = useNavigationStore((state) => state.activeScreen);

  if (activeScreen === 'results') {
    return <ResultsScreen />;
  }
  if (activeScreen === 'gameplay') {
    return <GameplayScreen />;
  }
  if (activeScreen === 'voting') {
    return <VotingScreen />;
  }
  if (activeScreen === 'lobby') {
    return <LobbyScreen />;
  }
  if (activeScreen === 'solo-1v1') {
    return <SoloEntryScreen />;
  }
  return <LandingScreen />;
};

export default App;
