import React from 'react';
import { motion } from 'framer-motion';
import { GameplayScreen } from './pages/GameplayScreen';
import { LandingScreen } from './pages/LandingScreen';
import { LobbyScreen } from './pages/LobbyScreen';
import { ResultsScreen } from './pages/ResultsScreen';
import { SoloEntryScreen } from './pages/SoloEntryScreen';
import { VotingScreen } from './pages/VotingScreen';
import { useNavigationStore } from './store/useNavigationStore';

export const App: React.FC = () => {
  const activeScreen = useNavigationStore((state) => state.activeScreen);

  const renderScreen = () => {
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

  return (
    <motion.div
      key={activeScreen}
      initial={{ opacity: 0.85, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {renderScreen()}
    </motion.div>
  );
};

export default App;
