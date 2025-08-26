import type {Metadata} from 'next';
import { Inter as FontSans, Fredoka } from "next/font/google"
import './globals.css';
import { cn } from "@/lib/utils"
import { ThemeProvider } from '@/components/layout/theme-provider';
import { AnnouncementBar } from '@/components/layout/announcement-bar';
import { Toaster } from '@/components/ui/toaster';
import { BackToTop } from '@/components/layout/back-to-top';

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: 'swap',
})

const fontDisplay = Fredoka({
  subsets: ["latin"],
  weight: '700',
  variable: '--font-display',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ResumeSage AI',
  description: 'Get instant feedback on your resume with the power of AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning={true}>
      <head />
      <body className={cn(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable,
          fontDisplay.variable
        )}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <AnnouncementBar />
            {children}
            <Toaster />
            <BackToTop />
          </ThemeProvider>
        </body>
    </html>
  );
}
