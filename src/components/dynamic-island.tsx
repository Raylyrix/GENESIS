
"use client";

import { useState } from 'react';
import { Mail, Calendar, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/app-context';
import { cn } from '@/lib/utils';
import { useSidebar } from './ui/sidebar';

export function DynamicIsland() {
  const { setActiveView, activeView } = useApp();
  const { setOpen: setSidebarOpen } = useSidebar();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const navItems = [
    { id: 'email', icon: Mail, label: 'Email' },
    { id: 'scheduler', icon: Calendar, label: 'Scheduler' },
    { id: 'ai', icon: Bot, label: 'AI Command' },
  ];

  const toggleView = (view) => {
    if (view === 'ai') {
        setSidebarOpen(prev => !prev);
        setActiveView(null);
    } else {
        setActiveView(activeView === view ? null : view);
        setSidebarOpen(false);
    }
  };

  const handleIslandClick = () => {
    if (!activeView) {
      setIsExpanded(!isExpanded);
    }
  };

  const islandWidth = isExpanded ? `w-[280px]` : `w-24`;
  const islandHeight = activeView ? `h-14` : `h-14`;

  return (
    <div 
      className="fixed top-0 left-0 right-0 h-24 z-50 flex justify-center"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div 
        className={cn(
            "absolute top-4 flex items-center justify-center rounded-full shadow-2xl transition-all duration-500 ease-in-out backdrop-blur-xl bg-black/50 text-white",
            islandWidth,
            islandHeight,
            isExpanded ? 'gap-2 px-4' : 'gap-0 px-2',
            isHovering || activeView ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
        )}
        onClick={handleIslandClick}
      >
        {!isExpanded ? (
             <div className="flex -space-x-2 overflow-hidden">
                {navItems.map((item) => (
                    <div key={item.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-black">
                        <item.icon className="h-full w-full p-1.5 text-white bg-gray-700/50 rounded-full" />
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
                    className="text-white hover:bg-gray-700/50 hover:text-white rounded-full"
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
    </div>
  );
}
