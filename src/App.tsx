import React, { useState } from 'react';
import HomePage from './components/HomePage';
import CommunicationModeSelect from './components/CommunicationModeSelect';
import ExamDashboard from './components/ExamDashboard';
import EnglishCommunicationPractice from './components/EnglishCommunicationPractice';
import { CommunicationMode } from './types';

export type AppView = 'home' | 'interview' | 'communication_modes' | 'communication_practice';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedCommunicationMode, setSelectedCommunicationMode] = useState<CommunicationMode>('everyday_conversation');
  const candidateName = "Sreerag G";

  if (currentView === 'home') {
    return (
      <div className="min-h-screen bg-[#05050A] text-slate-100 font-sans antialiased selection:bg-purple-500/30">
        <HomePage
          onSelectPractice={(mode) => {
            if (mode === 'communication') {
              setCurrentView('communication_modes');
            } else {
              setCurrentView('interview');
            }
          }}
          candidateName={candidateName}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen lg:max-h-screen lg:overflow-hidden bg-[#070b14] text-slate-100 flex flex-col font-sans antialiased relative selection:bg-purple-500/30">
      {/* Background radial glows matching dark navy & violet theme */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[400px] bg-purple-900/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed top-20 right-1/4 w-[500px] h-[350px] bg-cyan-900/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 min-h-0 max-w-[1750px] w-full mx-auto p-2 sm:p-2.5 flex flex-col overflow-hidden">

        {currentView === 'communication_modes' && (
          <CommunicationModeSelect
            onBackToHome={() => setCurrentView('home')}
            onSelectMode={(mode) => {
              setSelectedCommunicationMode(mode);
              setCurrentView('communication_practice');
            }}
            candidateName={candidateName}
          />
        )}

        {currentView === 'interview' && (
          <ExamDashboard
            initialPhase="setup"
            onBackToHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'communication_practice' && (
          <EnglishCommunicationPractice
            initialMode={selectedCommunicationMode}
            onBackToModes={() => setCurrentView('communication_modes')}
            onBackToHome={() => setCurrentView('home')}
            candidateName={candidateName}
          />
        )}
      </main>
    </div>
  );
}

