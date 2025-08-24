
"use client";

import { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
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
    // Remember the dismissal for the current session
    sessionStorage.setItem('announcementDismissed', 'true');
  };

  if (!isVisible || !announcement) {
    return null;
  }

  return (
    <div className="relative flex items-center justify-center gap-x-6 bg-primary px-6 py-2.5 sm:px-3.5 overflow-hidden">
        <div className="flex items-center gap-2 text-sm leading-6 text-primary-foreground whitespace-nowrap">
            <Megaphone className="h-5 w-5 flex-none" />
            <p className="animate-marquee">
                <strong className="font-semibold">Pengumuman:</strong>
                <span className="ml-2">{announcement}</span>
            </p>
            <p className="animate-marquee" aria-hidden="true">
                <strong className="font-semibold ml-8">Pengumuman:</strong>
                <span className="ml-2">{announcement}</span>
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
