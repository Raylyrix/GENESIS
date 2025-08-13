
"use client";

import React, { createContext, useState, useContext } from 'react';

type ViewType = 'email' | 'scheduler' | 'ai' | null;

interface AppContextType {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeView, setActiveView] = useState<ViewType>(null);

  return (
    <AppContext.Provider value={{ activeView, setActiveView }}>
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
