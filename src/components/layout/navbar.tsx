
import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Sparkles, Lightbulb, Bot, Award, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from './theme-toggle';
import Image from 'next/image';
import { cn } from '@/lib/utils';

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
    <header className="sticky top-0 z-40 w-full p-2 md:p-4">
        <div className="container mx-auto">
            <nav className="relative flex items-center justify-between px-4 py-2 bg-brand-blue border-4 border-brand-yellow rounded-xl shadow-retro">
                {/* Left side: Universal Hamburger Menu */}
                <div className="flex-1">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-black bg-brand-yellow border-2 border-black shadow-retro-sm hover:bg-brand-yellow/90"
                          >
                              <Menu className="h-8 w-8" />
                              <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56 mt-2 border-2 shadow-retro">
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
                             <DropdownMenuItem className="p-0">
                                <div className='flex items-center justify-between w-full p-2'>
                                     <span className="text-base">Ganti Tema</span>
                                     <ThemeToggle />
                                </div>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                </div>
                
                {/* Centered Logo */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <Link href="/" className="block transition-transform hover:scale-105">
                        <Image 
                          src="/logo.png" 
                          alt="VitaminCV Logo" 
                          width={250}
                          height={100}
                          className="h-20 w-auto"
                          priority
                        />
                    </Link>
                </div>

                {/* Right side: Empty for balance */}
                <div className="flex-1"></div>
            </nav>
        </div>
    </header>
  );
}
