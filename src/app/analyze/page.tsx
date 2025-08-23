
"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import { analyzeResume, type AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, AlertTriangle, Sparkles, Wand2, Download, Lock, RefreshCcw, Ticket } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import dynamic from 'next/dynamic';
import { StarIcon } from "@/components/ui/star-icon";
import { cn } from "@/lib/utils";
import { ReportPDF } from "@/components/layout/report-pdf";
import { Footer } from "@/components/layout/footer";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const PDFViewer = dynamic(() => import('@/components/layout/pdf-viewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex justify-center items-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
});

declare global {
    interface Window {
        snap: any;
    }
}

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


export default function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherMessage, setVoucherMessage] = useState({ type: '', text: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentOrderId = useRef<string | null>(null);


  // Refs for scrolling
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
      setIsUnlocked(false);
      setVoucherCode('');
      setVoucherMessage({ type: '', text: '' });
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
    setShowResults(false);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const resumeDataUri = reader.result as string;
        const result = await analyzeResume({ resumeDataUri, jobDescription });
        setAnalysis(result);
        setShowResults(true);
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
  
    const checkPaymentStatus = async (orderId: string) => {
        try {
            const response = await fetch(`/api/check-payment/${orderId}`);
            if (response.ok) {
                const data = await response.json();
                if (data.status === 'success') {
                    setIsUnlocked(true);
                    setError(null);
                    return true;
                }
            }
        } catch (e) {
            console.error("Failed to check payment status:", e);
        }
        return false;
    };

    const handlePayment = async () => {
        setIsPaying(true);
        setError(null);

        try {
            const orderId = `CV-BUDDY-${Date.now()}`;
            currentOrderId.current = orderId;
            const amount = 5000;

            const response = await fetch('/api/create-payment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ orderId, amount }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.details || 'Gagal membuat transaksi.');
            }

            const { token } = await response.json();

            if (token && window.snap) {
                window.snap.pay(token, {
                    onSuccess: async (result: any) => {
                        console.log('Payment success:', result);
                        const paid = await checkPaymentStatus(result.order_id);
                        if (!paid) {
                            setError("Verifikasi pembayaran gagal. Silakan coba lagi atau hubungi support.");
                        }
                    },
                    onPending: (result: any) => {
                        console.log('Payment pending:', result);
                        setError("Pembayaran Anda sedang diproses. Kami akan verifikasi sebentar lagi.");
                    },
                    onError: (error: any) => {
                        console.error('Payment error:', error);
                        setError("Pembayaran gagal. Silakan coba lagi.");
                    },
                    onClose: () => {
                        console.log('Payment popup closed');
                    }
                });
            } else {
                throw new Error('Gagal memuat gateway pembayaran.');
            }
        } catch (e) {
            if (e instanceof Error) {
                setError(e.message);
            } else {
                setError("Terjadi kesalahan yang tidak diketahui.");
            }
        } finally {
            setIsPaying(false);
        }
    };
    
    const handleRedeemVoucher = async () => {
        setVoucherMessage({ type: '', text: '' });
        if (!voucherCode.trim()) {
            setVoucherMessage({ type: 'error', text: 'Kode voucher tidak boleh kosong.'});
            return;
        }
        try {
            const response = await fetch('/api/vouchers/redeem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: voucherCode.trim() }),
            });
            const data = await response.json();
            if (response.ok) {
                setVoucherMessage({ type: 'success', text: 'Voucher berhasil digunakan! Laporan lengkap terbuka.'});
                setIsUnlocked(true);
            } else {
                 setVoucherMessage({ type: 'error', text: data.error });
            }
        } catch (e) {
            setVoucherMessage({ type: 'error', text: 'Gagal menggunakan voucher.' });
        }
    };


  const handleReset = () => {
    setFile(null);
    setFileUrl(null);
    setAnalysis(null);
    setShowResults(false);
    setIsUnlocked(false);
    setError(null);
    setJobDescription('');
    setVoucherCode('');
    setVoucherMessage({ type: '', text: '' });
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
    uploadRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  const analysisSections = analysis?.analysisReport;

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar showLinks={showResults} onUploadClick={() => uploadRef.current?.scrollIntoView({ behavior: 'smooth'})} onAnalysisClick={() => analysisRef.current?.scrollIntoView({ behavior: 'smooth'})}/>
      <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-40 md:pt-48 animate-fade-in">
        <div ref={uploadRef} className="w-full max-w-6xl space-y-16">
          {!showResults ? (
            <>
              <div className="text-center space-y-6">
                  <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground font-display">Analisis CV-mu</h1>
                  <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
                    Upload CV-mu dalam format PDF untuk mendapatkan analisis mendalam dari AI.
                  </p>
              </div>

              <div>
                <Card className="w-full shadow-retro border-2 rounded-xl max-w-2xl mx-auto">
                    <CardContent className="p-6 md:p-8 pt-6">
                      {error && !isLoading && !isPaying && (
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
              </>
            ) : (
              <div ref={analysisRef} className="scroll-mt-24">
                <div className="text-center mb-12">
                     <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground font-display">Hasil Analisismu</h1>
                    <p className="text-muted-foreground text-lg max-w-3xl mx-auto mt-4">
                        Berikut adalah laporan lengkap dari AI untuk CV yang kamu unggah.
                    </p>
                    <Button onClick={handleReset} variant="outline" className="mt-6 rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1 bg-background border-border">
                        <RefreshCcw className="mr-2 h-5 w-5" /> Analisis CV Lain
                    </Button>
                </div>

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
                        <div className="space-y-6">
                          <div className="text-center space-y-4">
                              <div>
                                <h2 className="text-4xl font-bold tracking-tight font-display">Laporan Analisis</h2>
                                <p className="text-muted-foreground">Masukan dari AI untuk CV-mu.</p>
                              </div>
                          </div>

                          {analysis.rating && <RatingCard rating={analysis.rating} />}
                           
                          {error && !isPaying && (
                            <Alert variant="destructive" className="my-4 border-2 shadow-retro-sm">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertTitle>Oops, Pembayaran Gagal!</AlertTitle>
                              <AlertDescription>{error}</AlertDescription>
                            </Alert>
                          )}
                          
                          <Accordion type="single" collapsible className="w-full rounded-xl border-2 shadow-retro bg-card mt-6" defaultValue="item-0">
                              {analysisSections?.map((section, index) => (
                                  <AccordionItem 
                                    value={`item-${index}`} 
                                    key={`section-${index}`} 
                                    className={index === analysisSections.length - 1 ? "border-b-0" : "border-b-2"}
                                    disabled={!isUnlocked && index > 0}
                                  >
                                      <AccordionTrigger className="text-left text-xl font-bold text-foreground px-6 py-5 hover:no-underline hover:bg-accent/10 rounded-t-lg disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:bg-transparent">
                                          <div className="flex items-center gap-3">
                                              {(!isUnlocked && index > 0) 
                                                ? <Lock className="h-6 w-6 text-muted-foreground" />
                                                : <Wand2 className="h-6 w-6 text-accent" />
                                              }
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
                            <>
                             <div className="mt-6 p-6 rounded-xl border-2 shadow-retro bg-primary/10 text-center space-y-4">
                                <div className="flex justify-center -space-x-4">
                                    {analysisSections?.slice(1, 4).map((section, index) => (
                                      <div key={`lock-icon-${index}`} className={cn("flex items-center gap-2 p-2 rounded-lg bg-card border-2", {'z-10': index === 1, 'z-20': index === 2})}>
                                        <Lock className="h-5 w-5 text-muted-foreground" />
                                      </div>
                                    ))}
                               </div>
                                <h3 className="text-2xl font-bold font-display text-foreground">Buka {analysisSections.length -1}+ Laporan Detail!</h3>
                                <p className="text-muted-foreground max-w-md mx-auto">
                                    Dapatkan analisis mendalam untuk semua bagian CV-mu dan tingkatkan peluangmu diterima kerja.
                                </p>
                                <div className="flex justify-center">
                                    <Button onClick={handlePayment} size="lg" className="rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1" disabled={isPaying}>
                                        {isPaying ? (
                                            <>
                                                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Memproses...
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="mr-2 h-5 w-5" /> Buka Laporan - Rp5.000
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                            
                            <div className="p-6 rounded-xl border-2 shadow-retro bg-card/50 text-center space-y-4">
                                <h3 className="text-xl font-bold font-display text-foreground">Punya Voucher?</h3>
                                <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                                  <Input 
                                      type="text" 
                                      placeholder="Masukkan kode voucher"
                                      value={voucherCode}
                                      onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                      className="max-w-xs text-center"
                                  />
                                  <Button onClick={handleRedeemVoucher} className="shadow-retro-sm">
                                      <Ticket className="mr-2 h-5 w-5" /> Gunakan
                                  </Button>
                                </div>
                                {voucherMessage.text && (
                                  <p className={`text-sm font-medium ${voucherMessage.type === 'success' ? 'text-green-600' : 'text-destructive'}`}>
                                    {voucherMessage.text}
                                  </p>
                                )}
                            </div>
                            </>
                          )}
                          
                          {isUnlocked && analysis && (
                              <ReportPDF analysis={analysis} fileName={file?.name}>
                                <Button size="lg" className="w-full rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1">
                                    <Download className="mr-2 h-5 w-5" /> Unduh Laporan PDF
                                </Button>
                              </ReportPDF>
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
              </div>
            )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
