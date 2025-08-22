import React from 'react';
import { Menu, FileUp, FileSearch, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from '@/lib/utils';

interface NavbarProps {
  onUploadClick: () => void;
  onPreviewClick: () => void;
  onAnalysisClick: () => void;
  showLinks: boolean;
}

export function Navbar({ onUploadClick, onPreviewClick, onAnalysisClick, showLinks }: NavbarProps) {
  
  const navLinks = [
    { label: 'Upload', icon: FileUp, action: onUploadClick },
    { label: 'Preview', icon: FileSearch, action: onPreviewClick },
    { label: 'Analysis', icon: Sparkles, action: onAnalysisClick },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 p-4 md:p-6">
      <nav className="container mx-auto flex h-20 max-w-6xl items-center justify-between rounded-xl border-2 bg-background/90 p-4 shadow-retro backdrop-blur-sm md:px-6">
        <div className="text-3xl font-bold tracking-tight text-foreground font-display">
          CV Buddy
        </div>
        
        {/* Desktop Menu */}
        <div className={cn("hidden md:flex items-center gap-2 transition-opacity duration-300", showLinks ? "opacity-100" : "opacity-0 pointer-events-none")}>
          {navLinks.map(link => (
            <Button key={link.label} variant="ghost" onClick={link.action} className="font-semibold">
              <link.icon className="mr-2 h-4 w-4" />
              {link.label}
            </Button>
          ))}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="border-2 shadow-retro-sm data-[state=open]:bg-accent data-[state=open]:text-accent-foreground">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={onUploadClick} className="text-base gap-2 p-2">
                  <FileUp className="h-4 w-4" /> Upload File
                </DropdownMenuItem>
                {showLinks && (
                  <>
                    <DropdownMenuItem onClick={onPreviewClick} className="text-base gap-2 p-2">
                      <FileSearch className="h-4 w-4" /> Preview
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onAnalysisClick} className="text-base gap-2 p-2">
                      <Sparkles className="h-4 w-4" /> Analysis
                    </DropdownMenuItem>
                  </>
                )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Placeholder for desktop to maintain balance when links are hidden */}
        <div className={cn("hidden md:flex", showLinks ? "w-0" : "w-[280px]")} />
      </nav>
    </header>
  );
}
