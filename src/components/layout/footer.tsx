
"use client";

import React from 'react';
import { Github, Twitter, Linkedin, Mail, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';
import Image from 'next/image';

const WavyBorder = () => (
    <svg className="w-full h-auto" viewBox="0 0 1440 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 16C120 16 120 0 240 0C360 0 360 16 480 16C600 16 600 0 720 0C840 0 840 16 960 16C1080 16 1080 0 1200 0C1320 0 1320 16 1440 16V32H0V16Z" fill="hsl(var(--background))"/>
    </svg>
);


export function Footer() {
  return (
    <footer className="w-full">
       <div className="container mx-auto px-4 md:px-6 mt-24 mb-12">
        <div className="relative bg-brand-blue text-primary-foreground py-12 md:py-16 text-center border-4 border-brand-yellow rounded-xl shadow-retro">
            <div className="px-4 md:px-6 flex flex-col items-center space-y-6">
                <h2 className="text-3xl md:text-5xl font-bold font-display">Siap untuk CV yang Lebih Baik?</h2>
                <p className="max-w-2xl">
                    Jangan biarkan kesempatanmu terlewat. Dapatkan analisis mendalam dan saran praktis dari AI untuk membuat CV-mu menonjol!
                </p>
                <Link href="/analyze">
                  <Button 
                      size="lg" 
                      className="rounded-xl text-lg font-bold border-4 border-border shadow-[8px_8px_0px_0px_hsl(var(--border))] hover:shadow-none transition-all hover:-translate-y-2 hover:-translate-x-2 bg-brand-yellow text-card-foreground hover:bg-brand-yellow/90 dark:bg-brand-blue dark:text-white dark:hover:bg-brand-blue/90 h-16 px-10 text-xl"
                  >
                      <Sparkles className="mr-3 h-6 w-6" />
                      Ayo Analisis CV-mu!
                  </Button>
                </Link>
            </div>
            <Image 
                src="/mascot1.png"
                alt="Mascot peeking"
                width={150}
                height={150}
                unoptimized
                className="absolute -bottom-12 -left-4 h-24 w-24 md:h-36 md:w-36 animate-float"
            />
            <Image 
                src="/mascot2.png"
                alt="Mascot peeking"
                width={150}
                height={150}
                unoptimized
                className="absolute -top-12 -right-4 h-24 w-24 md:h-36 md:w-36 animate-float"
                style={{ animationDelay: '1s' }}
            />
        </div>
      </div>
      
      <div className="bg-background text-foreground pt-4">
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="text-center md:text-left space-y-2">
                  <div className="flex items-center gap-3 justify-center md:justify-start font-display text-3xl font-bold">
                    VitaminCV
                  </div>
                  <p className="mt-2 text-muted-foreground max-w-md">
                    Analisis CV berbasis AI untuk membantumu mendapatkan pekerjaan impian.
                  </p>
                </div>
                <div className="flex flex-col md:flex-row justify-center md:justify-end items-center gap-3 md:gap-6 text-center">
                  <Link 
                    href="/tos" 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Syarat dan Ketentuan
                  </Link>
                  <Link 
                    href="/privacy-policy" 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Kebijakan Privasi
                  </Link>
                  <Link 
                    href="/disclaimer" 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Penafian
                  </Link>
                </div>
            </div>
            <div className="mt-12 text-center text-muted-foreground text-sm">
                &copy; {new Date().getFullYear()} VitaminCV. All Rights reserved.
            </div>
        </div>
      </div>
    </footer>
  );
}
