import React from 'react';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full mt-24 bg-accent text-accent-foreground">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-bold font-display text-foreground">CV Buddy</h3>
              <p className="mt-2 text-foreground/80 max-w-md">
                Analisis CV berbasis AI untuk membantumu mendapatkan pekerjaan impian.
              </p>
              <div className="mt-4 text-sm text-foreground/60">
                Made with ❤️
              </div>
            </div>
            <div className="flex flex-col items-center md:items-end gap-4">
                <p className="font-semibold text-lg text-foreground">Hubungi Kami</p>
                <div className="flex space-x-4">
                    <a href="#" className="text-foreground hover:text-primary transition-colors">
                        <Github className="w-6 h-6" />
                    </a>
                    <a href="#" className="text-foreground hover:text-primary transition-colors">
                        <Twitter className="w-6 h-6" />
                    </a>
                    <a href="#" className="text-foreground hover:text-primary transition-colors">
                        <Linkedin className="w-6 h-6" />
                    </a>
                    <a href="mailto:hello@cvbuddy.com" className="text-foreground hover:text-primary transition-colors">
                        <Mail className="w-6 h-6" />
                    </a>
                </div>
                <p className="text-sm text-foreground/60 mt-2">&copy; {new Date().getFullYear()} CV Buddy. All Rights Reserved.</p>
            </div>
        </div>
      </div>
    </footer>
  );
}
