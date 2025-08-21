"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import { analyzeResume, type AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, AlertTriangle } from "lucide-react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (analysis && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [analysis]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
       if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        setError("File is too large. Please upload a file smaller than 5MB.");
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setAnalysis(null);
      setError(null);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      setError("Please select a PDF file to analyze.");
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
          setError(`An error occurred during analysis: ${e.message}`);
        } else {
          setError("An unknown error occurred during analysis.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
        setError("Failed to read the file. Please try again.");
        setIsLoading(false);
    }
  };
  
  const analysisSections = analysis?.analysisReport;

  return (
    <main className="flex min-h-screen flex-col items-center bg-background p-4 md:p-12 font-sans">
      <div className="w-full max-w-3xl space-y-12">

        <div className="text-center space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">CVku</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Upload your resume to get instant, AI-powered feedback.
            </p>
        </div>

        <Card className="w-full shadow-none border">
            <CardContent className="p-8">
              {error && !isLoading && (
                <Alert variant="destructive" className="mb-6">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Upload Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid w-full items-center gap-2">
                  <Label htmlFor="resume-upload" className="font-semibold">Upload your Resume</Label>
                  <Input id="resume-upload" type="file" accept=".pdf" onChange={handleFileChange} />
                   <p className="text-sm text-muted-foreground pt-1">Please upload a PDF file (max 5MB).</p>
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={!file || isLoading}>
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Analyzing...
                        </>
                    ) : (
                        <>
                            Analyze Resume
                        </>
                    )}
                </Button>
              </form>
            </CardContent>
          </Card>


        <div ref={resultsRef} className="scroll-mt-12">
            {analysis && !isLoading && analysisSections && analysisSections.length > 0 && (
              <div className="space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight">Analysis Report</h2>
                    <p className="text-muted-foreground">Here is the breakdown of your resume.</p>
                </div>
                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                    {analysisSections.map((section, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger className="text-left text-lg font-semibold text-foreground">
                        {section.title}
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 pb-6">
                        <div className="space-y-6">
                            {section.analysis && (
                            <div className="space-y-2">
                                <h4 className="font-semibold text-muted-foreground text-base">Analysis</h4>
                                <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">{section.analysis}</p>
                            </div>
                            )}
                            {section.actionPoint && section.actionPoint !== "No improvement needed" && (
                            <div className="space-y-2">
                                <h4 className="font-semibold text-muted-foreground text-base">Action Point</h4>
                                <p className="text-foreground leading-relaxed whitespace-pre-wrap text-base">{section.actionPoint}</p>
                            </div>
                            )}
                        </div>
                        </AccordionContent>
                    </AccordionItem>
                    ))}
                </Accordion>
              </div>
            )}
            
            {analysis && !isLoading && (!analysisSections || analysisSections.length === 0) && (
                <Card>
                    <CardHeader className="items-center text-center">
                        <AlertTriangle className="h-10 w-10 text-destructive" />
                        <CardTitle className="text-2xl font-bold">Analysis Failed</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0 text-center space-y-4">
                        <p className="text-muted-foreground">
                        We're sorry, but the AI was unable to analyze your resume. This can sometimes happen with complex PDF layouts or unsupported formats. Please try a different resume or check if the PDF is text-selectable.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
    </main>
  );
}
