
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type SidebarContextType = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  side: 'left' | 'right';
  setSide: React.Dispatch<React.SetStateAction<'left' | 'right'>>;
  hasMounted: boolean;
};

const SidebarContext = React.createContext<SidebarContextType | undefined>(undefined);

export const useSidebar = () => {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = React.useState(false);
  const [side, setSide] = React.useState<'left' | 'right'>('right');
  const [hasMounted, setHasMounted] = React.useState(false);

  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    <SidebarContext.Provider value={{ open, setOpen, side, setSide, hasMounted }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = React.forwardRef<HTMLDivElement, React.ComponentProps<'aside'>>(
    ({ className, children, ...props }, ref) => {
    const { open, side, hasMounted } = useSidebar();

    if (!hasMounted) return null;

    return (
        <aside
            ref={ref}
            className={cn(
                "fixed top-0 h-screen w-96 bg-secondary/80 backdrop-blur-xl border-border shadow-2xl transition-transform duration-500 ease-in-out z-50",
                "transform-gpu", // Hardware acceleration for smoother animations
                side === 'left' ? "left-0 border-r" : "right-0 border-l",
                open
                ? "translate-x-0"
                : (side === 'left' ? "-translate-x-full" : "translate-x-full"),
                // Paper folding animation
                open 
                ? (side === 'left' ? 'origin-left' : 'origin-right') + ' scale-x-100'
                : (side === 'left' ? 'origin-left' : 'origin-right') + ' scale-x-0',
                className
            )}
            style={{
                perspective: '1000px', // For 3D transform effects
            }}
            {...props}
        >
            {children}
        </aside>
    );
});

Sidebar.displayName = "Sidebar";
