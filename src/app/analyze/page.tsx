
"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, AlertTriangle, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import dynamic from 'next/dynamic';
import { Footer } from "@/components/layout/footer";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";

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


export default function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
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
      setAnalysis(null);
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
    setAnalysis(null);
    setShowResults(true); // Trigger loading of the results component
  };
  
  const handleReset = () => {
    setFile(null);
    setFileUrl(null);
    setAnalysis(null);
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
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-40 md:pt-48 animate-fade-in">
        <div className="w-full max-w-6xl space-y-16">
          {!showResults ? (
            <div ref={uploadRef}>
              <div className="text-center space-y-6">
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
                             placeholder="Tempel deskripsi pekerjaan di sini untuk mendapatkan analisis yang lebih spesifik dan akurat..."
                             className="min-h-[120px]"
                           />
                           <p className="text-xs text-muted-foreground">
                             Analisis akan lebih fokus pada kecocokan CV dengan pekerjaan yang kamu inginkan.
                           </p>
                        </div>


                        <Button type="submit" className="w-full rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1" size="lg" disabled={!file || isLoading}>
                          <Sparkles className="mr-2 h-5 w-5" /> Analisis CV-ku!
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
        </div>
      </main>
      <Footer />
    </div>
  );
}
