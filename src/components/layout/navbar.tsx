
import React from 'react';
import Link from 'next/link';
import { Menu, FileUp, FileSearch, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface NavbarProps {
  onUploadClick?: () => void;
  onPreviewClick?: () => void;
  onAnalysisClick?: () => void;
  showLinks: boolean;
}

export function Navbar({ onUploadClick, onPreviewClick, onAnalysisClick, showLinks }: NavbarProps) {
  
  return (
    <header className="fixed top-0 left-0 right-0 z-40 p-4 md:p-6">
      <nav className="container mx-auto flex h-20 max-w-6xl items-center justify-between rounded-xl border-2 bg-background/90 p-4 shadow-retro backdrop-blur-sm md:px-6">
        <Link href="/" className="text-3xl font-bold tracking-tight text-foreground font-display">
          CV Buddy
        </Link>
        
        <div className="md:hidden">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="border-2 shadow-retro-sm data-[state=open]:bg-accent data-[state=open]:text-accent-foreground">
                      <Menu className="h-6 w-6" />
                      <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem asChild className="text-base gap-2 p-2">
                        <Link href="/analyze"><Sparkles className="h-4 w-4" /> Analisis CV</Link>
                    </DropdownMenuItem>
                    {showLinks && onUploadClick && onAnalysisClick && (
                      <>
                        <DropdownMenuItem onClick={onUploadClick} className="text-base gap-2 p-2">
                          <FileUp className="h-4 w-4" /> Upload Ulang
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onAnalysisClick} className="text-base gap-2 p-2">
                          <FileSearch className="h-4 w-4" /> Lihat Analisis
                        </DropdownMenuItem>
                      </>
                    )}
                </DropdownMenuContent>
              </DropdownMenu>
        </div>
        <div className="hidden md:flex items-center gap-4">
           <Link href="/analyze">
                <Button variant="ghost" className="text-lg font-semibold">
                    Analisis CV
                </Button>
            </Link>
            {showLinks && onUploadClick && onAnalysisClick && (
                <>
                    <Button onClick={onUploadClick} variant="ghost" className="text-lg font-semibold">
                        Upload Ulang
                    </Button>
                    <Button onClick={onAnalysisClick} variant="ghost" className="text-lg font-semibold">
                       Lihat Analisis
                    </Button>
                </>
            )}
        </div>
      </nav>
    </header>
  );
}
