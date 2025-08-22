import React from 'react';
import { Menu, FileUp, FileSearch, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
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
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="border-2 shadow-retro-sm">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="flex flex-col gap-4 pt-8">
                <div className="text-2xl font-bold tracking-tight text-foreground font-display mb-4">
                  Menu
                </div>
                <SheetClose asChild>
                  <Button variant="ghost" onClick={onUploadClick} className="justify-start text-lg gap-3 p-4">
                    <FileUp className="h-5 w-5" /> Upload File
                  </Button>
                </SheetClose>
                 {showLinks && (
                  <>
                    <SheetClose asChild>
                      <Button variant="ghost" onClick={onPreviewClick} className="justify-start text-lg gap-3 p-4">
                        <FileSearch className="h-5 w-5" /> Preview
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button variant="ghost" onClick={onAnalysisClick} className="justify-start text-lg gap-3 p-4">
                        <Sparkles className="h-5 w-5" /> Analysis
                      </Button>
                    </SheetClose>
                  </>
                 )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Placeholder for desktop to maintain balance when links are hidden */}
        <div className={cn("hidden md:flex", showLinks ? "w-0" : "w-[96px]")} />
      </nav>
    </header>
  );
}
