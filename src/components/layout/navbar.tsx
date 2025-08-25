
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
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from './theme-toggle';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const NavButton = ({ href, children, ...props }: { href: string; children: React.ReactNode }) => {
    return (
        <Link href={href} legacyBehavior passHref>
            <a 
              className="font-display text-xl text-brand-orange-dark bg-brand-yellow font-bold py-3 px-6 rounded-lg border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:-translate-y-1 hover:-translate-x-1 transition-all"
              {...props}
            >
                {children}
            </a>
        </Link>
    );
};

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
    <header className="sticky top-0 z-40 w-full bg-brand-blue border-b-8 border-brand-yellow py-3">
        <nav className="container mx-auto flex items-center justify-between px-4">
            {/* Left Desktop Nav */}
            <div className="hidden md:flex items-center gap-4">
                 <NavButton href="/analyze">Analisis</NavButton>
                 <button onClick={() => handleScroll('how-it-works')} className="font-display text-xl text-white font-bold py-3 px-4 transition-transform hover:scale-110">
                    Cara Kerja
                </button>
            </div>

            {/* Mobile Menu Trigger */}
            <div className="md:hidden">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                          <Menu className="h-8 w-8" />
                          <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56 mt-2">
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
                      className="h-24 w-auto"
                      priority
                    />
                </Link>
            </div>

            {/* Right Desktop Nav */}
            <div className="hidden md:flex items-center gap-4">
                <button onClick={() => handleScroll('features')} className="font-display text-xl text-white font-bold py-3 px-4 transition-transform hover:scale-110">
                    Fitur
                </button>
                <NavButton href="/#faq">Tanya Jawab</NavButton>
            </div>

            {/* Mobile Theme Toggle */}
            <div className="md:hidden">
                <ThemeToggle />
            </div>
        </nav>
    </header>
  );
}
