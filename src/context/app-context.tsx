
"use client";

import { CellData } from '@/components/spreadsheet';
import React, { createContext, useState, useContext } from 'react';

type ViewType = 'email' | 'scheduler' | null;

interface AppContextType {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  aiCommand: string | null;
  setAiCommand: (command: string | null) => void;
  sheetData: Record<string, CellData> | null;
  setSheetData: (data: Record<string, CellData> | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeView, setActiveView] = useState<ViewType>(null);
  const [aiCommand, setAiCommand] = useState<string | null>(null);
  const [sheetData, setSheetData] = useState<Record<string, CellData> | null>(null);

  const handleSetActiveView = (view: ViewType) => {
      setActiveView(view);
  }

  return (
    <AppContext.Provider value={{ 
        activeView, 
        setActiveView: handleSetActiveView, 
        aiCommand, 
        setAiCommand,
        sheetData,
        setSheetData
    }}>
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
