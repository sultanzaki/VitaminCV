"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import { analyzeResume, type AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import dynamic from 'next/dynamic';

// Dynamically import the PDF viewer to prevent SSR issues
const PDFViewer = dynamic(() => import('@/components/layout/pdf-viewer'), {
  ssr: false,
  loading: () => <div className="w-full h-96 flex justify-center items-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
});


export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (analysis && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [analysis]);


  const handleFileSelect = (selectedFile: File | null) => {
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError("Hanya file PDF yang diperbolehkan.");
        setFile(null);
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        setError("Ukuran file terlalu besar. Harap unggah file kurang dari 5MB.");
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setAnalysis(null);
      setError(null);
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

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const resumeDataUri = reader.result as string;
        const result = await analyzeResume({ resumeDataUri });
        setAnalysis(result);
      } catch (e) {
        if (e instanceof Error) {
          setError(`Terjadi kesalahan saat analisis: ${e.message}`);
        } else {
          setError("Terjadi kesalahan yang tidak diketahui saat analisis.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
        setError("Gagal membaca file. Silakan coba lagi.");
        setIsLoading(false);
    }
  };
  
  const analysisSections = analysis?.analysisReport;

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-24 animate-fade-in">
        <div className="w-full max-w-5xl space-y-8">

          <div className="text-center space-y-2">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">CVku</h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Dapatkan umpan balik instan untuk CV Anda dengan kekuatan AI.
              </p>
          </div>

          <Card className="w-full shadow-none border rounded-xl max-w-3xl mx-auto">
              <CardContent className="p-6 md:p-8">
                {error && !isLoading && (
                  <Alert variant="destructive" className="mb-6">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Kesalahan Unggah</AlertTitle>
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
                      <FileUp className={`w-10 h-10 mb-4 text-muted-foreground transition-colors ${isDragging ? 'text-primary' : ''}`} />
                      <p className="mb-2 text-sm text-foreground"><span className="font-semibold">Klik untuk mengunggah</span> atau seret dan lepas</p>
                      <p className="text-xs text-muted-foreground">PDF (Max. 5MB)</p>
                      <Input id="resume-upload" type="file" accept=".pdf" onChange={handleFileChange} className="hidden" ref={fileInputRef}/>
                   </div>
                   {file && <p className="text-sm text-center text-muted-foreground pt-1">File CV: {file.name}</p>}

                  <Button type="submit" className="w-full rounded-lg" size="lg" disabled={!file || isLoading}>
                      {isLoading ? (
                          <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sedang menganalisis...
                          </>
                      ) : (
                          <>
                              Analisis CV
                          </>
                      )}
                  </Button>
                </form>
              </CardContent>
            </Card>


          <div ref={resultsRef} className="scroll-mt-12 space-y-8">
              {analysis && <div className="border-b" />}
              
              {analysis && !isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-fade-in">
                  
                  {file && (
                    <div className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold tracking-tight">Pratinjau CV</h2>
                            <p className="text-muted-foreground">Ini adalah CV yang Anda unggah.</p>
                        </div>
                        <Card className="w-full rounded-xl overflow-hidden border">
                            <PDFViewer file={file} />
                        </Card>
                    </div>
                  )}
                  
                  {analysisSections && analysisSections.length > 0 && (
                    <div className="space-y-8">
                      <div className="text-center">
                          <h2 className="text-3xl font-bold tracking-tight">Laporan Analisis CV</h2>
                          <p className="text-muted-foreground">Berikut adalah rincian dari CV Anda.</p>
                      </div>
                      <Accordion type="single" collapsible className="w-full rounded-xl border" defaultValue="item-0">
                          {analysisSections.map((section, index) => (
                          <AccordionItem value={`item-${index}`} key={index} className={index === analysisSections.length - 1 ? "border-b-0" : ""}>
                              <AccordionTrigger className="text-left text-lg font-semibold text-foreground px-6 hover:no-underline">
                                  <div className="flex items-center gap-3">
                                      {section.actionPoint === "Tidak perlu perbaikan" ? (
                                        <CheckCircle className="h-5 w-5 text-green-500" />
                                      ) : (
                                        <XCircle className="h-5 w-5 text-destructive" />
                                      )}
                                      {section.title}
                                  </div>
                              </AccordionTrigger>
                              <AccordionContent className="pt-2 pb-6 px-6">
                              <div className="space-y-4 border-l-2 border-primary/20 pl-6 ml-2.5">
                                  {section.analysis && (
                                  <div className="space-y-2">
                                      <h4 className="font-semibold text-muted-foreground text-base">Analisis</h4>
                                      <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">{section.analysis}</p>
                                  </div>
                                  )}
                                  {section.actionPoint && section.actionPoint !== "Tidak perlu perbaikan" && (
                                    <div className="space-y-2">
                                      <h4 className="font-semibold text-muted-foreground text-base">Rekomendasi Perbaikan</h4>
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
                    </div>
                  )}
                </div>
              )}
              
              {analysis && !isLoading && (!analysisSections || analysisSections.length === 0) && (
                  <Card className="rounded-xl max-w-3xl mx-auto">
                      <CardContent className="p-8 text-center space-y-4">
                          <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
                          <h2 className="text-2xl font-bold">Analisis Gagal</h2>
                          <p className="text-muted-foreground">
                          Maaf, AI tidak dapat menganalisis resume Anda. Ini terkadang terjadi pada layout PDF yang kompleks atau format yang tidak didukung. Silakan coba resume lain atau periksa apakah teks dalam PDF dapat dipilih.
                          </p>
                      </CardContent>
                  </Card>
              )}
          </div>
        </div>
      </main>
    </div>
  );
}
