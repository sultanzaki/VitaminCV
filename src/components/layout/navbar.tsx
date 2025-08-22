import React from 'react';
import { cn } from '@/lib/utils';

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-b-[3px] border-border shadow-retro-sm">
      <nav className="container mx-auto flex h-20 max-w-6xl items-center justify-between px-4 md:px-6">
        <div className="text-3xl font-bold tracking-tight text-foreground font-display">
          CV Buddy
        </div>
      </nav>
    </header>
  );
}
