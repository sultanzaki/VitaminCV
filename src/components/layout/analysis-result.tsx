
"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import { analyzeResume, type AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, AlertTriangle, Sparkles, Wand2, Download, Lock, RefreshCcw, Ticket, ShoppingCart } from "lucide-react";
import dynamic from 'next/dynamic';
import { StarIcon } from "@/components/ui/star-icon";
import { cn } from "@/lib/utils";
import { ReportPDF } from "@/components/layout/report-pdf";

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

interface AnalysisResultProps {
    file: File;
    fileUrl: string;
    jobDescription: string;
    onReset: () => void;
}

const ShopeeIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" {...props}>
        <path fill="currentColor" d="M187.81 40.37a8 8 0 0 0-11-2.22l-42 22.11a8 8 0 0 0-3.57 10.42l15.11 36.32-35.42-3.13a8 8 0 0 0-7.79 6.27l-13.63 48.1a8 8 0 0 0 6.26 9.42L144 184a8.1 8.1 0 0 0 1.9.23 8 8 0 0 0 7.79-6.27l13.63-48.1a8 8 0 0 0-6.26-9.42l-20.15-6.09.28.16 28.53-12.68L204 144a8.1 8.1 0 0 0 1.9.23 8 8 0 0 0 7.79-6.27l13.63-48.1a8 8 0 0 0-6.26-9.42l-48.09-13.63a8 8 0 0 0-1.63-.21Zm-32.33 103.77L144 180.41l-47.88-13.52 11-38.83 45 4Z" />
        <path fill="currentColor" d="M228.68 76.62a8 8 0 0 0-9.42-6.26l-48.1 13.63a8 8 0 0 0-6.27 9.42L180.41 144l29.7-88.14a8 8 0 0 0-1.43-8.24ZM46.12 131.62a8 8 0 0 0-9.42-6.26L21.32 132a8 8 0 0 0-6.27 9.42l13.63 48.1a8 8 0 0 0 9.42 6.26l15.38-4.34Z" />
    </svg>
)

export default function AnalysisResult({ file, fileUrl, jobDescription, onReset }: AnalysisResultProps) {
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voucherCode, setVoucherCode] = useState('');
  const [isFullReport, setIsFullReport] = useState(false);
  const [shopeeLink, setShopeeLink] = useState<string | null>(null);

  useEffect(() => {
    const fetchShopeeLink = async () => {
        try {
            const response = await fetch('/api/shopee-link');
            if (response.ok) {
                const data = await response.json();
                setShopeeLink(data.shopeeLink);
            }
        } catch (error) {
            console.error("Failed to fetch shopee link", error);
        }
    }
    fetchShopeeLink();
  }, []);

  const handleUnlockAnalysis = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("File tidak ditemukan. Silakan kembali dan unggah lagi.");
      return;
    }
    if (!voucherCode.trim()) {
        setError("Silakan masukkan kode voucher untuk melanjutkan.");
        return;
    }

    setIsUnlocking(true);
    setError(null);
    
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const resumeDataUri = reader.result as string;
        const result = await analyzeResume({ resumeDataUri, jobDescription, voucherCode });
        setAnalysis(result);
        setIsFullReport(true); // Voucher was valid, so this is a full report
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("Terjadi kesalahan yang tidak diketahui saat analisis.");
        }
      } finally {
        setIsUnlocking(false);
      }
    };
    reader.onerror = () => {
        setError("Gagal membaca file. Silakan coba lagi.");
        setIsUnlocking(false);
    }
  };

  const getPreviewAnalysis = async () => {
    if (!file || analysis) return; // Don't run if file is missing or analysis is already done

    setIsLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const resumeDataUri = reader.result as string;
        // Call analyzeResume without a voucher code to get the preview
        const result = await analyzeResume({ resumeDataUri, jobDescription });
        setAnalysis(result);
        setIsFullReport(false);
      } catch (e) {
        if (e instanceof Error) {
          setError(`Terjadi kesalahan saat membuat pratinjau: ${e.message}`);
        } else {
          setError("Terjadi kesalahan yang tidak diketahui.");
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

  // Fetch the preview analysis on component mount
  useEffect(() => {
    getPreviewAnalysis();
  }, [file, jobDescription]);

  const analysisSections = analysis?.analysisReport;
  
  if (isLoading) {
    return (
        <div className="flex flex-col justify-center items-center text-center p-16 space-y-4">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <h2 className="text-4xl font-bold tracking-tight font-display">Menganalisis...</h2>
            <p className="text-muted-foreground">Sabar ya, AI sedang bekerja!</p>
        </div>
    );
  }

  return (
    <>
      <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground font-display">Hasil Analisismu</h1>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto mt-4">
            Berikut adalah laporan dari AI untuk CV yang kamu unggah.
          </p>
          <Button onClick={onReset} variant="outline" className="mt-6 rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1 bg-background border-border">
              <RefreshCcw className="mr-2 h-5 w-5" /> Analisis CV Lain
          </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        <div className="space-y-6 lg:order-first">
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
        
        <div className="space-y-6">
          {analysis && analysisSections && analysisSections.length > 0 ? (
            <>
              <div className="text-center space-y-4">
                  <div>
                    <h2 className="text-4xl font-bold tracking-tight font-display">Laporan Analisis</h2>
                    <p className="text-muted-foreground">Masukan dari AI untuk CV-mu.</p>
                  </div>
              </div>
              
              {analysis.rating && <RatingCard rating={analysis.rating} />}
                 
              <Accordion type="multiple" className="w-full rounded-xl border-2 shadow-retro bg-card mt-6" defaultValue={['item-0']}>
                  {analysisSections?.map((section, index) => {
                      const isUnlocked = isFullReport || section.analysis || section.actionPoint;
                      return (
                      <AccordionItem 
                        value={`item-${index}`} 
                        key={`section-${index}`} 
                        className={index === analysisSections.length - 1 ? "border-b-0" : "border-b-2"}
                        disabled={!isUnlocked}
                      >
                          <AccordionTrigger className="text-left text-xl font-bold text-foreground px-6 py-5 hover:no-underline hover:bg-accent/10 rounded-t-lg disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:bg-transparent">
                              <div className="flex items-center gap-3">
                                  {!isUnlocked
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
                  )})}
              </Accordion>

              {!isFullReport && (
                <Card className="mt-6 p-6 rounded-xl border-2 shadow-retro bg-primary/10 text-center space-y-6">
                    <div className="flex justify-center">
                        <div className="flex items-center justify-center h-16 w-16 rounded-full bg-card border-2 shadow-retro-sm">
                          <Lock className="h-8 w-8 text-primary" />
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold font-display text-foreground">Buka Laporan Detail!</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                        Gunakan voucher untuk membuka semua bagian laporan, mendapatkan analisis mendalam, dan mengunduh hasil dalam format PDF.
                    </p>
                    
                    <form onSubmit={handleUnlockAnalysis}>
                      <Card className="p-4 rounded-xl border-2 shadow-retro bg-card text-center space-y-4">
                          <h3 className="text-xl font-bold font-display text-foreground">Punya Voucher?</h3>
                           {error && (
                            <p className={`text-sm font-medium text-destructive`}>
                              {error}
                            </p>
                          )}
                          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                            <Input 
                                type="text" 
                                placeholder="Masukkan kode voucher"
                                value={voucherCode}
                                onChange={(e) => {
                                    setVoucherCode(e.target.value.toUpperCase())
                                    setError(null)
                                }}
                                className="max-w-xs text-center"
                                disabled={isUnlocking}
                            />
                            <Button type="submit" className="shadow-retro-sm" disabled={isUnlocking}>
                                {isUnlocking ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Ticket className="mr-2 h-5 w-5" />} 
                                Buka dan Temukan Potensimu!
                            </Button>
                          </div>
                           {shopeeLink && (
                              <div className="flex items-center justify-center pt-2">
                                <a href={shopeeLink} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                                    <Button type="button" variant="outline" className="shadow-retro-sm w-full" style={{backgroundColor: '#F95833', color: 'white', borderColor: '#F95833'}}>
                                      <ShopeeIcon className="mr-2 h-5 w-5" />
                                      Beli di Shopee
                                    </Button>
                                </a>
                              </div>
                            )}
                      </Card>
                    </form>
                </Card>
              )}
              
              {isFullReport && analysis && (
                  <ReportPDF analysis={analysis} fileName={file?.name}>
                    <Button size="lg" className="w-full rounded-lg text-lg font-bold border-2 shadow-retro-sm hover:shadow-none transition-all hover:-translate-y-1">
                        <Download className="mr-2 h-5 w-5" /> Unduh Laporan PDF
                    </Button>
                  </ReportPDF>
              )}

            </>
          ) : (
             <Card className="rounded-xl border-2 shadow-retro">
                <CardContent className="p-8 text-center space-y-4 pt-8">
                    <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
                    <h2 className="text-3xl font-bold font-display">Analisis Gagal</h2>
                    <p className="text-muted-foreground">
                      {error ? error : "Maaf, AI tidak dapat menganalisis CV ini. Mungkin formatnya tidak biasa atau file-nya rusak. Coba unggah file PDF lain."}
                    </p>
                </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

    
    