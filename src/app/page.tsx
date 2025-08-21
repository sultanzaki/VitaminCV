"use client";

import { useState, type FormEvent, useEffect } from "react";
import { analyzeResume, type AnalyzeResumeOutput } from "@/ai/flows/analyze-resume";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp, Loader2, Wand2, AlertTriangle, ArrowLeft, Briefcase } from "lucide-react";

type ParsedSection = {
  title: string;
  analysis: string;
  actionPoint: string;
  whyImportant: string;
};

const jobFacts = [
  "Tailoring your resume for each job application can increase your chances of getting an interview by over 50%.",
  "87% of recruiters use LinkedIn to check candidates. Make sure your profile is up-to-date!",
  "Using action verbs like 'managed', 'developed', or 'led' can make your resume more impactful.",
  "Most recruiters spend only 6-7 seconds scanning a resume. Keep it concise and easy to read.",
  "Over 98% of Fortune 500 companies use Applicant Tracking Systems (ATS) to screen resumes.",
  "Including a well-written cover letter can still be a deciding factor for many hiring managers.",
  "Networking is responsible for filling up to 85% of all jobs.",
  "The average length of a job search is about 5 months.",
];


const cleanText = (text: string) => {
  return text.replace(/[:*]/g, '').trim();
}

const parseAnalysis = (report: string): ParsedSection[] => {
    // Split by lines, then process to find sections
    const lines = report.split('\n').filter(line => line.trim() !== '');
    const sections: ParsedSection[] = [];
    let currentSection: ParsedSection | null = null;
    let currentPart: 'analysis' | 'actionPoint' | 'whyImportant' | null = null;

    for (const line of lines) {
        const lowerLine = line.toLowerCase();
        
        // Match section titles like "1. Overall Impression"
        const titleMatch = line.match(/^\d+\.\s+(.*)/);
        if (titleMatch) {
            if (currentSection) {
                sections.push(currentSection);
            }
            currentSection = {
                title: cleanText(titleMatch[1]),
                analysis: '',
                actionPoint: '',
                whyImportant: '',
            };
            currentPart = null; // Reset part
            continue;
        }

        if (!currentSection) continue;

        if (lowerLine.startsWith('analysis')) {
            currentPart = 'analysis';
            currentSection.analysis += cleanText(line.substring('analysis'.length)) + ' ';
        } else if (lowerLine.startsWith('action point')) {
            currentPart = 'actionPoint';
            currentSection.actionPoint += cleanText(line.substring('action point'.length)) + ' ';
        } else if (lowerLine.startsWith('why it’s important for you')) {
            currentPart = 'whyImportant';
            currentSection.whyImportant += cleanText(line.substring('why it’s important for you'.length)) + ' ';
        } else if (currentPart) {
            currentSection[currentPart] += cleanText(line) + ' ';
        }
    }
    if (currentSection) {
        sections.push(currentSection);
    }
    
    // Trim all the collected parts
    return sections.map(s => ({
        title: s.title.trim(),
        analysis: s.analysis.trim(),
        actionPoint: s.actionPoint.trim(),
        whyImportant: s.whyImportant.trim(),
    })).filter(s => s.title && (s.analysis || s.actionPoint || s.whyImportant));
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeResumeOutput | null>(null);
  const [parsedAnalysis, setParsedAnalysis] = useState<ParsedSection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFact, setCurrentFact] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setCurrentFact(jobFacts[Math.floor(Math.random() * jobFacts.length)]);
      interval = setInterval(() => {
        setCurrentFact(jobFacts[Math.floor(Math.random() * jobFacts.length)]);
      }, 5000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isLoading]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
       if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        setError("File is too large. Please upload a file smaller than 5MB.");
        setFile(null);
        return;
      }
      setFile(selectedFile);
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
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 font-body">
      <div className="w-full max-w-4xl mx-auto my-12 space-y-6">

        {!isLoading && !analysis && (
           <div className="text-center space-y-4">
             <div className="inline-block bg-primary/10 p-3 rounded-lg">
                <Briefcase className="h-10 w-10 text-primary" />
             </div>
             <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">ResumeSage AI</h1>
             <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
               Upload your resume to get instant, AI-powered feedback. We'll help you optimize it to land your dream job.
             </p>
           </div>
        )}

        {isLoading && (
          <div className="text-center space-y-4 flex flex-col items-center">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
             <h2 className="text-2xl font-semibold tracking-tight">Analyzing your resume...</h2>
             <p className="text-muted-foreground max-w-md mx-auto">Our AI is working its magic. This might take a moment.</p>
             <Card className="mt-8 w-full max-w-md animate-fade-in">
                <CardHeader>
                    <CardTitle className="text-base font-medium text-muted-foreground">Job Seeking Fact</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-foreground text-center text-base">{currentFact}</p>
                </CardContent>
             </Card>
          </div>
        )}

        {!isLoading && analysis && parsedAnalysis.length > 0 && (
          <Card className="border-0 md:border shadow-none md:shadow-sm">
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="space-y-1">
                  <CardTitle className="text-2xl md:text-3xl">Your Analysis Report</CardTitle>
                  <CardDescription>
                    Here is a detailed breakdown of your resume's strengths and weaknesses.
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
                    <AccordionTrigger className="text-left hover:no-underline text-lg font-semibold">
                      {section.title}
                    </AccordionTrigger>
                    <AccordionContent className="pt-2">
                      <div className="space-y-6">
                        {section.analysis && (
                           <div className="space-y-2">
                            <h4 className="font-semibold text-foreground text-md">Analysis</h4>
                            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{section.analysis}</p>
                          </div>
                        )}
                        {section.actionPoint && (
                          <div className="space-y-2">
                            <h4 className="font-semibold text-foreground text-md">Action Point</h4>
                            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{section.actionPoint}</p>
                          </div>
                        )}
                        {section.whyImportant && (
                          <div className="space-y-2">
                            <h4 className="font-semibold text-foreground text-md">Why It’s Important</h4>
                            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{section.whyImportant}</p>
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
          <Card className="w-full max-w-lg mx-auto border-0 md:border shadow-none md:shadow-sm">
            <CardContent className="pt-6">
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Upload Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="resume-upload" className="sr-only">PDF Document</Label>
                  <Input id="resume-upload" type="file" accept=".pdf" onChange={handleFileChange} />
                   <p className="text-xs text-muted-foreground pt-1">Please upload a PDF file (max 5MB).</p>
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={!file || isLoading}>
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
