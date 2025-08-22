import type {Metadata} from 'next';
import { Poppins as FontSans, Fredoka } from "next/font/google"
import './globals.css';
import { cn } from "@/lib/utils"

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
})

const fontHeading = Fredoka({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400"],
})

export const metadata: Metadata = {
  title: 'CVku - Analisis CV Berbasis AI',
  description: 'Dapatkan umpan balik instan untuk CV Anda dengan kekuatan AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={cn(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable,
          fontHeading.variable
        )}>{children}</body>
    </html>
  );
}
