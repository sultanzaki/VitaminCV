
"use client";

import Link from "next/link";
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Bot, Award, Heart, MessageSquare, Lightbulb, Upload, Sparkles, Loader2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const qnaData = [
    {
        question: "Apa itu ATS dan kenapa CV saya harus ATS-friendly?",
        answer: "ATS (Applicant Tracking System) adalah software yang digunakan perusahaan untuk menyaring CV secara otomatis. CV yang ATS-friendly memastikan informasimu bisa dibaca dengan benar oleh sistem, sehingga meningkatkan peluangmu untuk lolos ke tahap selanjutnya. Hindari tabel, gambar berlebihan, dan font yang sulit dibaca."
    },
    {
        question: "Seberapa panjang seharusnya CV yang ideal?",
        answer: "Untuk mahasiswa atau fresh graduate, satu halaman sudah cukup. Fokus pada informasi yang paling relevan dan berdampak. Jika kamu punya banyak pengalaman kerja yang relevan (lebih dari 10 tahun), dua halaman masih bisa diterima."
    },
    {
        question: "Perlukah saya mencantumkan foto di CV?",
        answer: "Tergantung pada negara dan industri yang kamu tuju. Di Indonesia, banyak perusahaan masih mengharapkan foto. Namun, untuk perusahaan multinasional atau jika melamar ke luar negeri (seperti AS atau Inggris), sebaiknya jangan cantumkan foto untuk menghindari bias."
    },
    {
        question: "Bagaimana cara menulis deskripsi pengalaman kerja yang baik?",
        answer: "Gunakan metode STAR (Situation, Task, Action, Result). Jelaskan tugasmu, aksi yang kamu ambil, dan hasil yang kamu capai (idealnya dengan angka). Contoh: 'Meningkatkan engagement media sosial sebesar 25% dalam 3 bulan dengan membuat konten interaktif dan jadwal posting yang konsisten.'"
    }
]

const features = [
    {
        icon: <Bot className="h-10 w-10 text-accent" />,
        title: "Analisis AI Cerdas",
        description: "Dapatkan feedback mendalam tentang setiap bagian CV-mu, mulai dari info kontak hingga pengalaman kerja."
    },
    {
        icon: <Award className="h-10 w-10 text-accent" />,
        title: "Saran ATS-Friendly",
        description: "Pastikan CV-mu lolos saringan awal sistem pelacakan pelamar (ATS) dengan saran yang terbukti efektif."
    },
    {
        icon: <Sparkles className="h-10 w-10 text-accent" />,
        title: "Rating & Skor Instan",
        description: "Lihat kualitas CV-mu dalam sekejap dengan sistem rating bintang yang mudah dipahami dan memotivasi."
    }
]

const testimonials = [
    {
        name: "Budi Santoso",
        role: "Mahasiswa Tingkat Akhir",
        avatar: "https://placehold.co/100x100.png",
        comment: "VitaminCV ngebantu banget! Aku jadi tahu apa aja yang perlu diperbaiki di CV-ku. Fitur analisisnya keren dan sarannya mudah diikuti.",
        hint: "person face"
    },
    {
        name: "Citra Lestari",
        role: "Fresh Graduate",
        avatar: "https://placehold.co/100x100.png",
        comment: "Awalnya bingung kenapa lamaranku sering ditolak. Setelah pakai VitaminCV, aku sadar CV-ku nggak ATS-friendly. Sekarang jadi lebih pede!",
        hint: "person face"
    },
    {
        name: "Agung Wijaya",
        role: "Pencari Magang",
        avatar: "https://placehold.co/100x100.png",
        comment: "UI-nya seru dan nggak ngebosenin. Prosesnya juga cepet banget. Highly recommended buat mahasiswa yang lagi nyari kerja pertama.",
        hint: "person face"
    }
]

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 animate-fade-in pt-12 md:pt-16 overflow-hidden">
        <div className="w-full max-w-6xl space-y-24">
           <div className="relative">
              <div className="text-center space-y-6 pt-8 md:pt-2">
                  <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground font-display">Upgrade CV-mu, Sekarang!</h1>
                  <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
                    Dapatkan feedback dari AI untuk membuat CV-mu dilirik perusahaan impian. Cepat dan mudah!
                  </p>
                  <div className="pt-4">
                    <Link href="/analyze" legacyBehavior={false}>
                    <Button 
                        size="lg" 
                        className="group rounded-xl font-bold border-4 border-border 
                                    shadow-[6px_6px_0px_0px_hsl(var(--border))] hover:shadow-none 
                                    transition-all hover:-translate-y-2 hover:-translate-x-2 
                                    bg-accent text-accent-foreground hover:bg-accent/90 
                                    h-16 md:h-16 px-8 md:px-10 text-lg md:text-xl"
                        >
                        <Sparkles className="mr-2 h-6 w-6" />
                        Mulai Analisis 
                        <span className="relative ml-2 inline-block 
                                        h-9 md:h-8 w-[95px] md:w-[90px] overflow-hidden 
                                        rounded-md border-2 border-border bg-brand-yellow 
                                        px-1 py-1 text-center font-bold text-card-foreground 
                                        shadow-[2px_2px_0px_0px_hsl(var(--border))]">
                            <div className="absolute inset-0 animate-swipe-up">
                            <div className="flex h-full items-center justify-center">Gratis</div>
                            <div className="flex h-full items-center justify-center">Free</div>
                            <div className="flex h-full items-center justify-center">무료</div>
                            <div className="flex h-full items-center justify-center">無料</div>
                            <div className="flex h-full items-center justify-center">Gratis</div>
                            </div>
                        </span>
                        </Button>

                    </Link>
                  </div>
              </div>
              <Image 
                  key={new Date().getTime()}
                  src="/mascot1.png"
                  alt="Mascot peeking from the side"
                  width={200}
                  height={200}
                  unoptimized
                  className="absolute -bottom-20 -left-4 h-28 w-28 md:h-48 md:w-48 animate-float"
              />
              <Image 
                  key={new Date().getTime() + 1}
                  src="/mascot2.png"
                  alt="Mascot peeking from the side"
                  width={200}
                  height={200}
                  unoptimized
                  className="absolute -top-20 -right-4 h-28 w-28 md:h-48 md:w-48 animate-float"
                  style={{ animationDelay: '1s' }}
              />
          </div>


          <div className="border-b-2" />
          
          <div id="how-it-works" className="w-full max-w-4xl mx-auto scroll-mt-24">
              <div className="text-center space-y-4 mb-12">
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-display">Cara Kerjanya Simpel!</h2>
                  <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                      Hanya dalam 3 langkah mudah, CV-mu siap jadi yang terbaik.
                  </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                  <div className="space-y-4">
                      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border-2 border-primary shadow-retro-sm mb-4">
                          <Upload className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="text-2xl font-bold font-display">1. Upload CV</h3>
                      <p className="text-muted-foreground">Seret atau pilih file PDF CV-mu yang ingin dianalisis.</p>
                  </div>
                   <div className="space-y-4">
                      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border-2 border-primary shadow-retro-sm mb-4">
                          <Bot className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="text-2xl font-bold font-display">2. Analisis AI</h3>
                      <p className="text-muted-foreground">AI kami akan menganalisis CV-mu secara mendalam.</p>
                  </div>
                   <div className="space-y-4">
                      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border-2 border-primary shadow-retro-sm mb-4">
                          <Heart className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="text-2xl font-bold font-display">3. Dapatkan Hasil</h3>
                      <p className="text-muted-foreground">Lihat laporan lengkap dan saran perbaikan untuk CV-mu.</p>
                  </div>
              </div>
          </div>
          
          <div className="border-b-2" />

           <div id="features" className="w-full max-w-4xl mx-auto scroll-mt-24">
              <div className="text-center space-y-4 mb-12">
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-display">Fitur Unggulan Kami</h2>
                  <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                      Semua yang kamu butuhkan untuk membuat CV yang sempurna.
                  </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {features.map((feature, index) => (
                      <Card key={index} className="shadow-retro border-2 text-center">
                          <CardContent className="p-8 space-y-4 pt-8">
                              <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl bg-accent/10 mb-4">
                                {feature.icon}
                              </div>
                              <h3 className="text-2xl font-bold font-display">{feature.title}</h3>
                              <p className="text-muted-foreground">{feature.description}</p>
                          </CardContent>
                      </Card>
                  ))}
              </div>
            </div>

            <div className="border-b-2" />
            
            <div className="w-full max-w-4xl mx-auto">
                <div className="text-center space-y-4 mb-12">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-display">Kata Mereka Tentang Kami</h2>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Jangan hanya percaya kata kami, lihat apa kata pengguna lain!
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, index) => (
                        <Card key={index} className="shadow-retro border-2">
                           <CardContent className="p-6 space-y-4 relative pt-6">
                                <MessageSquare className="absolute top-4 right-4 h-8 w-8 text-accent/20" />
                                <p className="text-muted-foreground italic">"{testimonial.comment}"</p>
                                <div className="flex items-center gap-4 pt-4">
                                    <Avatar className="h-12 w-12 border-2 border-border shadow-retro-sm">
                                        <AvatarImage src={testimonial.avatar} alt={testimonial.name} data-ai-hint={testimonial.hint} />
                                        <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-bold text-foreground">{testimonial.name}</p>
                                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

          <div className="border-b-2" />
          
          <div id="faq" className="w-full max-w-3xl mx-auto scroll-mt-24">
              <div className="text-center space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-display">Tanya Jawab</h2>
                  <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                      Beberapa pertanyaan yang sering muncul dari teman-teman.
                  </p>
              </div>
              
              <Accordion type="single" collapsible className="w-full rounded-xl border-2 shadow-retro bg-card mt-8">
                {qnaData.map((item, index) => (
                    <AccordionItem value={`item-${index}`} key={index} className={index === qnaData.length - 1 ? "border-b-0" : "border-b-2"}>
                        <AccordionTrigger className="text-left text-lg font-bold text-foreground px-6 py-5 hover:no-underline hover:bg-accent/10 rounded-t-lg">
                            <div className="flex items-center gap-3">
                                <Lightbulb size={24} className="text-accent" />
                                {item.question}
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 pb-6 px-6">
                            <div className="space-y-4 border-l-2 border-primary/50 pl-6 ml-3">
                                <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">{item.answer}</p>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
              </Accordion>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

    