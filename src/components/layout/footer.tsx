
"use client";

import React from 'react';
import { Github, Twitter, Linkedin, Mail, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';

const WavyBorder = () => (
    <svg className="w-full h-auto" viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 24C120 24 120 0 240 0C360 0 360 24 480 24C600 24 600 0 720 0C840 0 840 24 960 24C1080 24 1080 0 1200 0C1320 0 1320 24 1440 24V48H0V24Z" fill="hsl(var(--background))"/>
    </svg>
);


export function Footer() {
  return (
    <footer className="w-full mt-24">
      <div className="bg-primary text-primary-foreground py-12 md:py-20 text-center">
          <div className="container mx-auto px-4 md:px-6 flex flex-col items-center space-y-6">
              <h2 className="text-3xl md:text-5xl font-bold font-display">Siap untuk CV yang Lebih Baik?</h2>
              <p className="max-w-2xl">
                  Jangan biarkan kesempatanmu terlewat. Dapatkan analisis mendalam dan saran praktis dari AI untuk membuat CV-mu menonjol!
              </p>
              <Link href="/analyze">
                <Button 
                    size="lg" 
                    className="rounded-xl text-lg font-bold border-4 border-border shadow-[8px_8px_0px_0px_hsl(var(--border))] hover:shadow-none transition-all hover:-translate-y-2 hover:-translate-x-2 bg-accent text-accent-foreground hover:bg-accent/90 h-16 px-10 text-xl"
                >
                    <Sparkles className="mr-3 h-6 w-6" />
                    Ayo Analisis CV-mu!
                </Button>
              </Link>
          </div>
      </div>
      <div className='bg-primary'>
        <WavyBorder />
      </div>
      <div className="bg-background text-foreground">
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="text-center md:text-left">
                  <h3 className="text-2xl font-bold font-display">CV Buddy</h3>
                  <p className="mt-2 text-muted-foreground max-w-md">
                    Analisis CV berbasis AI untuk membantumu mendapatkan pekerjaan impian.
                  </p>
                </div>
                <div className="flex flex-col items-center md:items-end gap-4">
                    <p className="font-semibold text-lg text-foreground">Hubungi Kami</p>
                    <div className="flex space-x-4">
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                            <Github className="w-6 h-6" />
                        </a>
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                            <Twitter className="w-6 h-6" />
                        </a>
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                            <Linkedin className="w-6 h-6" />
                        </a>
                        <a href="mailto:hello@cvbuddy.com" className="text-muted-foreground hover:text-primary transition-colors">
                            <Mail className="w-6 h-6" />
                        </a>
                    </div>
                </div>
            </div>
            <div className="mt-12 text-center text-muted-foreground text-sm">
                &copy; {new Date().getFullYear()} CV Buddy. All Rights Reserved.
            </div>
        </div>
      </div>
    </footer>
  );
}
