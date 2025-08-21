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
    const sections: ParsedSection[] = [];
    // Split the report by section titles (e.g., "1. Overall Impression")
    const reportSections = report.split(/\n(?=\d+\.\s)/).filter(s => s.trim());

    for (const sectionText of reportSections) {
        const lines = sectionText.split('\n').map(line => line.trim()).filter(line => line);
        if (lines.length === 0) continue;

        const titleMatch = lines[0].match(/^\d+\.\s+(.*)/);
        const title = titleMatch ? cleanText(titleMatch[1]) : 'Untitled Section';
        
        const section: ParsedSection = {
            title,
            analysis: '',
            actionPoint: '',
            whyImportant: '',
        };

        let currentPart: 'analysis' | 'actionPoint' | 'whyImportant' | null = null;

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i];
            const lowerLine = line.toLowerCase();

            if (lowerLine.startsWith('analysis')) {
                currentPart = 'analysis';
                section.analysis += cleanText(line.substring('analysis'.length)) + ' ';
            } else if (lowerLine.startsWith('action point')) {
                currentPart = 'actionPoint';
                section.actionPoint += cleanText(line.substring('action point'.length)) + ' ';
            } else if (lowerLine.startsWith('why it’s important for you') || lowerLine.startsWith('why it\'s important')) {
                currentPart = 'whyImportant';
                const prefix = lowerLine.startsWith('why it’s important for you') ? 'why it’s important for you' : 'why it\'s important';
                section.whyImportant += cleanText(line.substring(prefix.length)) + ' ';
            } else if (currentPart) {
                section[currentPart] += cleanText(line) + ' ';
            }
        }
        
        section.analysis = section.analysis.trim();
        section.actionPoint = section.actionPoint.trim();
        section.whyImportant = section.whyImportant.trim();

        if (section.analysis || section.actionPoint || section.whyImportant) {
            sections.push(section);
        }
    }
    
    return sections;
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
    setParsedAnalysis([]);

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
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4 font-sans dark:bg-gray-900">
      <div className="w-full max-w-4xl mx-auto my-12 space-y-8">

        {!analysis && !isLoading && (
           <div className="text-center space-y-4">
             <div className="inline-block bg-slate-100 p-4 rounded-xl">
                <Briefcase className="h-10 w-10 text-slate-700" />
             </div>
             <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-800 dark:text-white">ResumeSage AI</h1>
             <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
               Upload your resume to get instant, AI-powered feedback. We&apos;ll help you optimize it to land your dream job.
             </p>
           </div>
        )}

        {isLoading && (
          <div className="text-center space-y-6 flex flex-col items-center">
            <Loader2 className="h-14 w-14 text-slate-700 animate-spin" />
             <h2 className="text-3xl font-semibold tracking-tight">Analyzing your resume...</h2>
             <p className="text-gray-500 max-w-md mx-auto">Our AI is working its magic. This might take a moment.</p>
             <Card className="mt-8 w-full max-w-md animate-fade-in bg-white dark:bg-gray-800 shadow-md">
                <CardHeader>
                    <CardTitle className="text-md font-medium text-gray-500 dark:text-gray-400">Job Seeking Fact</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-700 dark:text-gray-200 text-center text-lg">{currentFact}</p>
                </CardContent>
             </Card>
          </div>
        )}

        {analysis && !isLoading && parsedAnalysis.length > 0 && (
          <Card className="bg-white dark:bg-gray-800 shadow-lg border-gray-200 dark:border-gray-700 rounded-2xl">
            <CardHeader className="p-8">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="space-y-2">
                  <CardTitle className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">Your Analysis Report</CardTitle>
                  <CardDescription className="text-gray-500 dark:text-gray-400 text-base">
                    Here is a detailed breakdown of your resume&apos;s strengths and weaknesses.
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={handleReset} className="dark:text-white dark:border-gray-600 dark:hover:bg-gray-700">
                  <ArrowLeft className="mr-2 h-4 w-4" />Analyze Another
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-8 pt-0">
              <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                {parsedAnalysis.map((section, index) => (
                  <AccordionItem value={`item-${index}`} key={index} className="border-b dark:border-gray-700">
                    <AccordionTrigger className="text-left hover:no-underline text-xl font-semibold text-gray-700 dark:text-gray-200">
                      {section.title}
                    </AccordionTrigger>
                    <AccordionContent className="pt-4 pb-6">
                      <div className="space-y-6">
                        {section.analysis && (
                           <div className="space-y-2">
                            <h4 className="font-semibold text-gray-800 dark:text-white text-lg">Analysis</h4>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-base">{section.analysis}</p>
                          </div>
                        )}
                        {section.actionPoint && (
                          <div className="space-y-2">
                            <h4 className="font-semibold text-gray-800 dark:text-white text-lg">Action Point</h4>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-base">{section.actionPoint}</p>
                          </div>
                        )}
                        {section.whyImportant && (
                          <div className="space-y-2">
                            <h4 className="font-semibold text-gray-800 dark:text-white text-lg">Why It’s Important</h4>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-base">{section.whyImportant}</p>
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
        
        {analysis && !isLoading && parsedAnalysis.length === 0 && (
            <Card className="bg-white dark:bg-gray-800 shadow-lg border-gray-200 dark:border-gray-700 rounded-2xl">
                <CardHeader className="p-8">
                    <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
                    <CardTitle className="text-2xl text-center font-bold text-gray-800 dark:text-white">Parsing Error</CardTitle>
                </CardHeader>
                <CardContent className="p-8 pt-0 text-center space-y-4">
                    <p className="text-gray-600 dark:text-gray-300">
                        We couldn&apos;t automatically parse the analysis report from the AI. You can view the raw report below.
                    </p>
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-md text-left text-sm whitespace-pre-wrap overflow-x-auto">
                        {analysis.analysisReport}
                    </div>
                     <Button variant="outline" onClick={handleReset} className="dark:text-white dark:border-gray-600 dark:hover:bg-gray-700">
                        <ArrowLeft className="mr-2 h-4 w-4" />Try Again
                    </Button>
                </CardContent>
            </Card>
        )}


        {!analysis && !isLoading && (
          <Card className="w-full max-w-lg mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-2xl border-gray-200 dark:border-gray-700">
            <CardContent className="p-8">
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Upload Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid w-full items-center gap-2">
                  <Label htmlFor="resume-upload" className="sr-only">PDF Document</Label>
                  <Input id="resume-upload" type="file" accept=".pdf" onChange={handleFileChange} className="file:text-slate-600 dark:file:text-slate-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                   <p className="text-sm text-gray-500 dark:text-gray-400 pt-1">Please upload a PDF file (max 5MB).</p>
                </div>
                <Button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300" size="lg" disabled={!file || isLoading}>
                  <Wand2 className="mr-2 h-5 w-5" /> Analyze Resume
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
