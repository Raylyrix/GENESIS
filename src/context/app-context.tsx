
"use client";

import React, { createContext, useState, useContext } from 'react';

type ViewType = 'email' | 'scheduler' | 'ai' | null | { type: 'ai', command: string };

interface AppContextType {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  aiCommand: string | null;
  setAiCommand: (command: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeView, setActiveView] = useState<ViewType>(null);
  const [aiCommand, setAiCommand] = useState<string | null>(null);

  const handleSetActiveView = (view: ViewType) => {
    if (typeof view === 'object' && view !== null && view.type === 'ai') {
      setActiveView('ai');
      setAiCommand(view.command);
    } else {
      setActiveView(view);
      if (view !== 'ai') {
          setAiCommand(null);
      }
    }
  }

  return (
    <AppContext.Provider value={{ activeView, setActiveView: handleSetActiveView, aiCommand, setAiCommand }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
