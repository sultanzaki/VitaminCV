
import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Sparkles, Lightbulb, Bot, Award, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from './theme-toggle';
import Image from 'next/image';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleScroll = (id: string) => {
    if (pathname === '/') {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    } else {
        router.push(`/#${id}`);
    }
  };
  
  return (
    <header className="fixed top-[var(--announcement-bar-height)] left-0 right-0 z-40 p-4 md:p-6 transition-all">
      <nav className="container mx-auto flex h-20 max-w-6xl items-center justify-between rounded-xl border-2 bg-background/90 p-4 shadow-retro backdrop-blur-sm md:px-6">
        <Link href="/" className="flex items-center gap-3 text-3xl font-bold tracking-tight text-foreground font-display">
          <Image src="/logo.png" alt="VitaminCV Logo" width={40} height={40} className="h-10 w-auto" />
          VitaminCV
        </Link>
        
        <div className="flex items-center gap-2">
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
                        <DropdownMenuItem onClick={() => handleScroll('how-it-works')} className="text-base gap-2 p-2">
                            <Bot className="h-4 w-4" /> Cara Kerja
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleScroll('features')} className="text-base gap-2 p-2">
                            <Award className="h-4 w-4" /> Fitur
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleScroll('faq')} className="text-base gap-2 p-2">
                            <Lightbulb className="h-4 w-4" /> Tanya Jawab
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild className="text-base gap-2 p-2">
                            <Link href="/admin"><Key className="h-4 w-4" /> Admin</Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
            </div>
            <div className="hidden md:flex items-center gap-4">
               <Link href="/analyze">
                    <Button variant="ghost" className="text-lg font-semibold">
                        Analisis CV
                    </Button>
                </Link>
                <Button onClick={() => handleScroll('how-it-works')} variant="ghost" className="text-lg font-semibold">
                    Cara Kerja
                </Button>
                <Button onClick={() => handleScroll('features')} variant="ghost" className="text-lg font-semibold">
                    Fitur
                </Button>
                <Button onClick={() => handleScroll('faq')} variant="ghost" className="text-lg font-semibold">
                    Tanya Jawab
                </Button>
            </div>
            <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
