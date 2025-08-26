
"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, AlertTriangle, Sparkles, Lightbulb } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import dynamic from 'next/dynamic';
import { Footer } from "@/components/layout/footer";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const AnalysisResult = dynamic(() => import('@/components/layout/analysis-result'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col justify-center items-center text-center p-16 space-y-4">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <h2 className="text-4xl font-bold tracking-tight font-display">Menganalisis...</h2>
        <p className="text-muted-foreground">Sabar ya, AI sedang bekerja!</p>
    </div>
  )
});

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


export default function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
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
      setError(null);
      setShowResults(false);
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
    // We don't set analysis here anymore, it's handled in the result component
    setShowResults(true); // Trigger loading and display of the results component
    setIsLoading(false); // Stop loading on this page
  };
  
  const handleReset = () => {
    setFile(null);
    setFileUrl(null);
    setShowResults(false);
    setError(null);
    setJobDescription('');
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
    uploadRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 animate-fade-in pt-12 md:pt-16">
        <div className="w-full max-w-6xl space-y-16">
          {!showResults ? (
            <div ref={uploadRef} className="pt-8">
              <div className="text-center space-y-6 mb-10">
                  <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground font-display">Analisis CV-mu</h1>
                  <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
                    Upload CV-mu dalam format PDF untuk mendapatkan analisis mendalam dari AI.
                  </p>
              </div>

              <div>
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

                        <div className="space-y-2">
                           <Label htmlFor="job-description">Deskripsi Pekerjaan (Opsional)</Label>
                           <Textarea
                             id="job-description"
                             value={jobDescription}
                             onChange={(e) => setJobDescription(e.target.value)}
                             placeholder="Ketik deskripsi pekerjaan di sini untuk mendapatkan analisis yang lebih spesifik dan akurat"
                             className="min-h-[120px]"
                           />
                           <p className="text-xs text-muted-foreground">
                             Analisis akan lebih fokus pada kecocokan CV dengan pekerjaan yang kamu inginkan.
                           </p>
                        </div>


                        <Button type="submit" className="w-full rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1" size="lg" disabled={!file || isLoading}>
                          {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Sparkles className="mr-2 h-5 w-5" />} Analisis yuk!
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <div ref={analysisRef} className="scroll-mt-24 w-full">
                <AnalysisResult 
                  file={file!}
                  fileUrl={fileUrl!}
                  jobDescription={jobDescription}
                  onReset={handleReset}
                />
              </div>
            )}
            
          {!showResults && (
            <div id="faq" className="w-full max-w-4xl mx-auto pt-12 scroll-mt-24">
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
          )}

        </div>
      </main>
      <Footer />
    </div>
  );
}
