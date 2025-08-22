import React from 'react';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 p-4 md:p-6">
      <nav className="container mx-auto flex h-20 max-w-6xl items-center justify-between rounded-xl border-2 bg-background/90 p-4 shadow-retro backdrop-blur-sm md:px-6">
        <div className="text-3xl font-bold tracking-tight text-foreground font-display">
          CV Buddy
        </div>
        <div className="md:hidden">
            <Button variant="ghost" size="icon" className="border-2 shadow-retro-sm">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
            </Button>
        </div>
      </nav>
    </header>
  );
}
