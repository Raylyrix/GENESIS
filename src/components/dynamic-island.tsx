
"use client";

import { useState, useEffect } from 'react';
import { Mail, Calendar, Bot, Bell, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/app-context';
import { cn } from '@/lib/utils';

export function DynamicIsland() {
  const { setActiveView, activeView } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    // Only show the notification on the client-side after initial render
    setShowNotification(true);
  }, []);

  const navItems = [
    { id: 'email', icon: Mail, label: 'Email' },
    { id: 'scheduler', icon: Calendar, label: 'Scheduler' },
    { id: 'ai', icon: Bot, label: 'AI Command' },
  ];

  const toggleView = (view) => {
    setActiveView(activeView === view ? null : view);
  };

  const handleIslandClick = () => {
    if (!activeView) {
      setIsExpanded(!isExpanded);
    }
  };

  const islandWidth = isExpanded ? `w-[280px]` : `w-24`;
  const islandHeight = activeView ? `h-14` : `h-14`;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center">
      <div 
        className={cn(
            "flex items-center justify-center bg-black text-white rounded-full shadow-2xl transition-all duration-500 ease-in-out",
            islandWidth,
            islandHeight,
            isExpanded ? 'gap-2 px-4' : 'gap-0 px-2'
        )}
        onClick={handleIslandClick}
      >
        {!isExpanded ? (
             <div className="flex -space-x-2 overflow-hidden">
                {navItems.map((item) => (
                    <div key={item.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-black">
                        <item.icon className="h-full w-full p-1.5 text-white bg-gray-700 rounded-full" />
                    </div>
                ))}
            </div>
        ) : (
          <>
            {navItems.map((item) => (
                <Button 
                    key={item.id}
                    variant="ghost" 
                    size="icon" 
                    className="text-white hover:bg-gray-700 hover:text-white rounded-full"
                    onClick={(e) => {
                        e.stopPropagation();
                        toggleView(item.id);
                        setIsExpanded(false);
                    }}
                >
                    <item.icon className="h-5 w-5" />
                </Button>
            ))}
          </>
        )}
      </div>

       {showNotification && (
          <div className="absolute top-0 right-[-240px] flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-lg animate-in fade-in slide-in-from-top-2 duration-500">
             <Bell className="h-5 w-5 text-primary" />
             <p className="text-sm font-medium">AI finished scraping 5 profiles.</p>
             <ChevronRight className="h-5 w-5 text-muted-foreground" />
             <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowNotification(false)}>
                <X className="h-4 w-4" />
             </Button>
          </div>
       )}
    </div>
  );
}
