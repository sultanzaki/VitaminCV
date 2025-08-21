"use client";

import { useState, type FormEvent } from "react";
import { analyzeResume, type AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, Wand2, AlertTriangle, ArrowLeft } from "lucide-react";

type ParsedSection = {
  title: string;
  analysis: string;
  actionPoint: string;
  whyImportant: string;
};

const parseAnalysis = (report: string): ParsedSection[] => {
  const sections = report.split(/\n(?=\d+\.\s.*)/).filter(s => s.trim() !== '');

  return sections.map(sectionText => {
      const lines = sectionText.trim().split('\n');
      const title = lines[0] || 'Untitled Section';
      const content = lines.slice(1).join('\n');

      const analysisMarker = 'Analysis';
      const actionPointMarker = 'Action Point';
      const whyImportantMarker = 'Why It’s Important for You';

      const actionPointIndex = content.indexOf(actionPointMarker);
      const whyImportantIndex = content.indexOf(whyImportantMarker);

      const analysisContent = content.substring(
          content.indexOf(analysisMarker) + analysisMarker.length,
          actionPointIndex > -1 ? actionPointIndex : whyImportantIndex > -1 ? whyImportantIndex : content.length
      ).trim();

      let actionPointContent = '';
      if (actionPointIndex > -1) {
          actionPointContent = content.substring(
              actionPointIndex + actionPointMarker.length,
              whyImportantIndex > -1 ? whyImportantIndex : content.length
          ).trim();
      }

      let whyImportantContent = '';
      if (whyImportantIndex > -1) {
          whyImportantContent = content.substring(
              whyImportantIndex + whyImportantMarker.length
          ).trim();
      }

      return {
          title,
          analysis: analysisContent,
          actionPoint: actionPointContent,
          whyImportant: whyImportantContent
      };
  }).filter(s => s.analysis || s.actionPoint || s.whyImportant);
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
  const [parsedAnalysis, setParsedAnalysis] = useState<ParsedSection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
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
        if (result.analysisReport) {
          setParsedAnalysis(parseAnalysis(result.analysisReport));
        }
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

  const handleReset = () => {
    setFile(null);
    setAnalysis(null);
    setParsedAnalysis([]);
    setError(null);
    setIsLoading(false);
    const fileInput = document.getElementById('resume-upload') as HTMLInputElement;
    if (fileInput) {
        fileInput.value = "";
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-8 bg-background font-body">
      <div className="w-full max-w-4xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">ResumeSage AI</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Get instant, AI-powered feedback on your resume to land your dream job.
          </p>
        </header>

        {isLoading && (
          <Card className="w-full max-w-lg mx-auto shadow-lg animate-pulse">
            <CardContent className="p-12 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="h-16 w-16 text-primary animate-spin" />
              <p className="text-lg font-medium text-muted-foreground">Our AI is analyzing your resume...</p>
              <p className="text-sm text-muted-foreground">This may take a few moments.</p>
            </CardContent>
          </Card>
        )}

        {!isLoading && analysis && parsedAnalysis.length > 0 && (
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="space-y-1">
                  <CardTitle className="text-2xl md:text-3xl">Analysis Report</CardTitle>
                  <CardDescription>
                    Here is a detailed breakdown of your resume's strengths and areas for improvement.
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={handleReset}>
                  <ArrowLeft className="mr-2 h-4 w-4" />Analyze Another
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                {parsedAnalysis.map((section, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger className="text-left hover:no-underline text-lg">
                      {section.title}
                    </AccordionTrigger>
                    <AccordionContent className="pt-2">
                      <div className="space-y-6">
                        {section.analysis && (
                           <div>
                            <h4 className="font-semibold text-accent mb-2 text-md">Analysis</h4>
                            <p className="text-muted-foreground whitespace-pre-wrap">{section.analysis}</p>
                          </div>
                        )}
                        {section.actionPoint && (
                          <div>
                            <h4 className="font-semibold text-accent mb-2 text-md">Action Point</h4>
                            <p className="text-muted-foreground whitespace-pre-wrap">{section.actionPoint}</p>
                          </div>
                        )}
                        {section.whyImportant && (
                          <div>
                            <h4 className="font-semibold text-accent mb-2 text-md">Why It’s Important for You</h4>
                            <p className="text-muted-foreground whitespace-pre-wrap">{section.whyImportant}</p>
                          </div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        )}

        {!isLoading && !analysis && (
          <Card className="w-full max-w-lg mx-auto shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2"><FileUp /> Upload Your Resume</CardTitle>
              <CardDescription>Upload your resume in PDF format to get started. Max file size: 5MB.</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="resume-upload">PDF Document</Label>
                  <Input id="resume-upload" type="file" accept=".pdf" onChange={handleFileChange} className="file:text-primary-foreground file:bg-primary hover:file:bg-primary/90"/>
                </div>
                <Button type="submit" className="w-full" disabled={!file}>
                  <Wand2 className="mr-2 h-4 w-4" /> Analyze Resume
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
