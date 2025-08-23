
"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import { analyzeResume, type AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, AlertTriangle, Sparkles, Wand2, Lightbulb, Upload, Bot, Award, Heart, MessageSquare, Lock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import dynamic from 'next/dynamic';
import { StarIcon } from "@/components/ui/star-icon";
import { cn } from "@/lib/utils";
import { Footer } from "@/components/layout/footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const PDFViewer = dynamic(() => import('@/components/layout/pdf-viewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex justify-center items-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
});

const StarRating = ({ rating, className }: { rating: number, className?: string }) => (
  <div className={cn("flex items-center justify-center gap-1", className)}>
    {[...Array(5)].map((_, index) => (
      <StarIcon
        key={index}
        className={`w-8 h-8 ${index < rating ? 'text-current' : 'text-current/30'}`}
        isFilled={index < rating}
      />
    ))}
  </div>
);

const RatingCard = ({ rating }: { rating: number }) => {
    const ratingColor = rating <= 2 ? 'text-destructive' : rating <= 4 ? 'text-primary' : 'text-accent';
    const ratingBg = rating <= 2 ? 'bg-destructive/10' : rating <= 4 ? 'bg-primary/10' : 'bg-accent/10';

    return (
        <Card className={cn("shadow-retro border-2", ratingBg)}>
             <CardContent className={cn("p-4 text-center space-y-2 pt-4", ratingColor)}>
                <StarRating rating={rating} />
                <p className="font-bold text-2xl">{rating}/5</p>
                <p className="text-sm font-medium text-foreground/80">
                    {rating <= 2 ? "Butuh Banyak Peningkatan" : rating <= 4 ? "Sudah Bagus!" : "CV Keren Banget!"}
                </p>
            </CardContent>
        </Card>
    );
};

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
        comment: "CV Buddy ngebantu banget! Aku jadi tahu apa aja yang perlu diperbaiki di CV-ku. Fitur analisisnya keren dan sarannya mudah diikuti."
    },
    {
        name: "Citra Lestari",
        role: "Fresh Graduate",
        avatar: "https://placehold.co/100x100.png",
        comment: "Awalnya bingung kenapa lamaranku sering ditolak. Setelah pakai CV Buddy, aku sadar CV-ku nggak ATS-friendly. Sekarang jadi lebih pede!"
    },
    {
        name: "Agung Wijaya",
        role: "Pencari Magang",
        avatar: "https://placehold.co/100x100.png",
        comment: "UI-nya seru dan nggak ngebosenin. Prosesnya juga cepet banget. Highly recommended buat mahasiswa yang lagi nyari kerja pertama."
    }
]

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Refs for scrolling
  const uploadRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const analysisRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showResults && analysisRef.current) {
      analysisRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showResults]);
  
  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  const handleFileSelect = (selectedFile: File | null) => {
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError("Hanya file PDF yang diperbolehkan.");
        setFile(null);
        setFileUrl(null);
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        setError("Ukuran file terlalu besar. Harap unggah file kurang dari 5MB.");
        setFile(null);
        setFileUrl(null);
        return;
      }
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setFileUrl(url);
      setAnalysis(null);
      setError(null);
      setShowResults(false);
      setIsUnlocked(false);

      setTimeout(() => {
        uploadRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      handleFileSelect(event.target.files[0]);
    }
  };
  
  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };
  
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      handleFileSelect(event.dataTransfer.files[0]);
      event.dataTransfer.clearData();
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      setError("Silakan pilih file PDF untuk dianalisis.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setShowResults(false); // Hide previous results before showing new ones

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const resumeDataUri = reader.result as string;
        const result = await analyzeResume({ resumeDataUri });
        setAnalysis(result);
        setShowResults(true); // Show results section after getting analysis
      } catch (e) {
        if (e instanceof Error) {
          setError(`Terjadi kesalahan saat analisis`);
        } else {
          setError("Terjadi kesalahan yang tidak diketahui saat analisis.");
        }
        setShowResults(false);
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
        setError("Gagal membaca file. Silakan coba lagi.");
        setIsLoading(false);
    }
  };
  
  const handleUnlock = () => {
      // In a real app, this would trigger the payment flow.
      // For now, we'll just simulate a successful payment.
      setIsUnlocked(true);
  };

  const scrollToSection = (ref: React.RefObject<HTMLDivElement>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  
  const analysisSections = analysis?.analysisReport;
  const freeSections = analysisSections?.slice(0, 1);
  const lockedSections = analysisSections?.slice(1);

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar 
        onUploadClick={() => scrollToSection(uploadRef)}
        onPreviewClick={() => scrollToSection(previewRef)}
        onAnalysisClick={() => scrollToSection(analysisRef)}
        showLinks={!!file}
      />
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-40 md:pt-48 animate-fade-in">
        <div className="w-full max-w-6xl space-y-24">
          <div className="text-center space-y-6">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground font-display">Upgrade CV-mu, Sekarang!</h1>
              <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
                Dapatkan feedback dari AI untuk membuat CV-mu dilirik perusahaan impian. Cepat dan mudah!
              </p>
              <div className="pt-4">
                <Button onClick={() => scrollToSection(uploadRef)} size="lg" className="rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Mulai Analisis
                </Button>
              </div>
          </div>

          <div className="border-b-2" />
          
          <div className="w-full max-w-4xl mx-auto">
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

          <div ref={uploadRef} className="scroll-mt-24">
            <Card className="w-full shadow-retro border-2 rounded-xl max-w-2xl mx-auto">
                <CardContent className="p-6 md:p-8 pt-6">
                  {error && !isLoading && (
                    <Alert variant="destructive" className="mb-6 border-2 shadow-retro-sm">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Waduh, Error!</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <form onSubmit={handleSubmit} className="space-y-6">
                     <div 
                        className={`relative flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                          ${isDragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50 hover:bg-muted/50'}`
                        }
                        onDragEnter={handleDragEnter}
                        onDragOver={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <FileUp className={`w-12 h-12 mb-4 text-muted-foreground transition-colors ${isDragging ? 'text-primary' : ''}`} />
                        <p className="mb-2 text-lg font-semibold text-foreground">Klik atau <span className="text-primary">Seret File</span> ke Sini</p>
                        <p className="text-xs text-muted-foreground">Hanya PDF, Maksimal 5MB</p>
                        <Input id="resume-upload" type="file" accept=".pdf" onChange={handleFileChange} className="hidden" ref={fileInputRef}/>
                     </div>
                     {file && <p className="text-sm text-center text-muted-foreground pt-1">Nama File: {file.name}</p>}

                    <Button type="submit" className="w-full rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1" size="lg" disabled={!file || isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Menganalisis...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-5 w-5" /> Analisis CV-ku!
                            </>
                        )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
            
            <div ref={previewRef} className="scroll-mt-24"/>

            {showResults && <div className="border-b-2" />}
            
            {showResults && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  
                  {fileUrl && (
                    <div className="space-y-6 lg:order-last">
                        <div className="text-center">
                            <h2 className="text-4xl font-bold tracking-tight font-display">Pratinjau CV</h2>
                            <p className="text-muted-foreground">CV yang kamu unggah.</p>
                        </div>
                        <Card className="w-full rounded-xl overflow-hidden border-2 shadow-retro flex items-center justify-center">
                             <div className="w-full">
                                  <PDFViewer file={fileUrl} />
                              </div>
                        </Card>
                    </div>
                  )}
                  
                  {isLoading && (
                    <div className="space-y-6">
                      <div className="text-center">
                        <h2 className="text-4xl font-bold tracking-tight font-display">Menganalisis...</h2>
                        <p className="text-muted-foreground">Sabar ya, AI sedang bekerja!</p>
                      </div>
                      <div className="flex justify-center items-center p-16">
                        <Loader2 className="h-16 w-16 animate-spin text-primary" />
                      </div>
                    </div>
                  )}

                  {analysis && !isLoading && (
                    <>
                      {analysisSections && analysisSections.length > 0 ? (
                        <div ref={analysisRef} className="space-y-6 scroll-mt-24">
                          <div className="text-center space-y-4">
                              <div>
                                <h2 className="text-4xl font-bold tracking-tight font-display">Laporan Analisis</h2>
                                <p className="text-muted-foreground">Masukan dari AI untuk CV-mu.</p>
                              </div>
                          </div>

                          {analysis.rating && <RatingCard rating={analysis.rating} />}

                          <Accordion type="single" collapsible className="w-full rounded-xl border-2 shadow-retro bg-card mt-6" defaultValue="item-0">
                              {freeSections?.map((section, index) => (
                                  <AccordionItem value={`item-${index}`} key={`free-${index}`} className="border-b-2">
                                      <AccordionTrigger className="text-left text-xl font-bold text-foreground px-6 py-5 hover:no-underline hover:bg-accent/10 rounded-t-lg">
                                          <div className="flex items-center gap-3">
                                              <Wand2 className="h-6 w-6 text-accent" />
                                              {section.title}
                                          </div>
                                      </AccordionTrigger>
                                      <AccordionContent className="pt-2 pb-6 px-6">
                                      <div className="space-y-4 border-l-2 border-primary/50 pl-6 ml-3">
                                          {section.analysis && (
                                          <div className="space-y-2">
                                              <h4 className="font-semibold text-muted-foreground text-base">Analisis:</h4>
                                              <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">{section.analysis}</p>
                                          </div>
                                          )}
                                          {section.actionPoint && section.actionPoint !== "Tidak perlu perbaikan" && (
                                            <div className="space-y-2">
                                              <h4 className="font-semibold text-muted-foreground text-base">Saran Aksi:</h4>
                                              <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">
                                                {section.actionPoint}
                                              </p>
                                            </div>
                                          )}
                                      </div>
                                      </AccordionContent>
                                  </AccordionItem>
                              ))}
                              
                              {isUnlocked && lockedSections?.map((section, index) => (
                                  <AccordionItem value={`item-locked-${index}`} key={`locked-${index}`} className={index === lockedSections.length - 1 ? "border-b-0" : "border-b-2"}>
                                      <AccordionTrigger className="text-left text-xl font-bold text-foreground px-6 py-5 hover:no-underline hover:bg-accent/10">
                                          <div className="flex items-center gap-3">
                                              <Wand2 className="h-6 w-6 text-accent" />
                                              {section.title}
                                          </div>
                                      </AccordionTrigger>
                                      <AccordionContent className="pt-2 pb-6 px-6">
                                          <div className="space-y-4 border-l-2 border-primary/50 pl-6 ml-3">
                                               {section.analysis && (
                                                <div className="space-y-2">
                                                    <h4 className="font-semibold text-muted-foreground text-base">Analisis:</h4>
                                                    <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">{section.analysis}</p>
                                                </div>
                                                )}
                                                {section.actionPoint && section.actionPoint !== "Tidak perlu perbaikan" && (
                                                <div className="space-y-2">
                                                    <h4 className="font-semibold text-muted-foreground text-base">Saran Aksi:</h4>
                                                    <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">
                                                    {section.actionPoint}
                                                    </p>
                                                </div>
                                                )}
                                          </div>
                                      </AccordionContent>
                                  </AccordionItem>
                              ))}
                          </Accordion>

                          {!isUnlocked && (
                            <div className="mt-6 p-6 rounded-xl border-2 shadow-retro bg-primary/10 text-center space-y-4">
                               <div className="flex justify-center">
                                    {lockedSections?.map((section, index) => (
                                      <div key={`lock-icon-${index}`} className={cn("flex items-center gap-2 p-2 rounded-lg bg-card border-2 -ml-3 first:ml-0", {'z-10': index === 1, 'z-20': index === 2})}>
                                        <Lock className="h-5 w-5 text-muted-foreground" />
                                        <p className="font-semibold text-sm hidden sm:block">{section.title}</p>
                                      </div>
                                    ))}
                               </div>

                                <h3 className="text-2xl font-bold font-display text-foreground">Buka Laporan Lengkap!</h3>
                                <p className="text-muted-foreground max-w-md mx-auto">
                                    Dapatkan analisis mendalam untuk semua bagian CV-mu dan tingkatkan peluangmu diterima kerja.
                                </p>
                                <Button onClick={handleUnlock} size="lg" className="rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1">
                                    <Sparkles className="mr-2 h-5 w-5" /> Buka Laporan - Rp5.000
                                </Button>
                            </div>
                          )}

                        </div>
                      ) : (
                        <Card className="rounded-xl border-2 shadow-retro max-w-3xl mx-auto lg:col-span-2">
                            <CardContent className="p-8 text-center space-y-4 pt-8">
                                <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
                                <h2 className="text-3xl font-bold font-display">Analisis Gagal</h2>
                                <p className="text-muted-foreground">
                                  Maaf, AI tidak dapat menganalisis CV ini. Mungkin formatnya tidak biasa atau file-nya rusak. Coba unggah file PDF lain.
                                </p>
                            </CardContent>
                        </Card>
                      )}
                    </>
                  )}
                </div>
            )}
            
           <div className="border-b-2" />
           
            <div className="w-full max-w-4xl mx-auto">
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
                                        <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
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
          
          <div className="w-full max-w-3xl mx-auto">
              <div className="text-center space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-display">Tanya Jawab</h2>
                  <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                      Beberapa pertanyaan yang sering muncul dari teman-teman mahasiswa.
                  </p>
              </div>
              
              <Accordion type="single" collapsible className="w-full rounded-xl border-2 shadow-retro bg-card mt-8">
                {qnaData.map((item, index) => (
                    <AccordionItem value={`item-${index}`} key={index} className={index === qnaData.length - 1 ? "border-b-0" : "border-b-2"}>
                        <AccordionTrigger className="text-left text-lg font-bold text-foreground px-6 py-5 hover:no-underline hover:bg-accent/10 rounded-t-lg">
                            <div className="flex items-center gap-3">
                                <Lightbulb className="h-6 w-6 text-accent" />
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

    