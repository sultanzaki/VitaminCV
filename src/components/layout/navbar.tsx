import React from 'react';

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-b-2">
      <nav className="container mx-auto flex h-20 max-w-5xl items-center justify-between px-4 md:px-6">
        <div className="font-heading text-3xl font-bold tracking-tight text-foreground">
          CVku
        </div>
      </nav>
    </header>
  );
}
