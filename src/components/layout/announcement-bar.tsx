
"use client";

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui/button';

export function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if the announcement has been dismissed during the current session
    const dismissed = sessionStorage.getItem('announcementDismissed');
    if (dismissed === 'true') {
        return;
    }

    async function fetchAnnouncement() {
      try {
        const response = await fetch('/api/announcement', { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (data.announcement) {
            setAnnouncement(data.announcement);
            setIsVisible(true);
          }
        }
      } catch (error) {
        console.error('Failed to fetch announcement:', error);
      }
    }
    fetchAnnouncement();
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    document.documentElement.style.setProperty('--announcement-bar-height', '0px');
    // Remember the dismissal for the current session
    sessionStorage.setItem('announcementDismissed', 'true');
  };
  
  useEffect(() => {
    if (isVisible) {
      document.documentElement.style.setProperty('--announcement-bar-height', '40px');
    } else {
      document.documentElement.style.setProperty('--announcement-bar-height', '0px');
    }
    
    return () => {
       document.documentElement.style.setProperty('--announcement-bar-height', '0px');
    }
  }, [isVisible]);

  if (!isVisible || !announcement) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-x-6 bg-primary px-6 h-[var(--announcement-bar-height)] sm:px-3.5 overflow-hidden transition-all">
        <div className="flex items-center gap-2 text-sm leading-6 text-primary-foreground whitespace-nowrap">
            <p className="animate-marquee">
                <span className="mx-4">{announcement}</span>
            </p>
            <p className="animate-marquee" aria-hidden="true">
                <span className="mx-4">{announcement}</span>
            </p>
        </div>
         <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="-m-1.5 flex-none p-1.5 text-primary-foreground hover:bg-primary/80"
                onClick={handleDismiss}
            >
                <span className="sr-only">Dismiss</span>
                <X className="h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}
