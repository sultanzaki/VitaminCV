'use server';

/**
 * @fileOverview An AI resume analyzer flow.
 *
 * - analyzeResume - A function that handles the resume analysis process.
 * - AnalyzeResumeInput - The input type for the analyzeResume function.
 * - AnalyzeResumeOutput - The return type for the analyzeResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeResumeInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      'The resume document in PDF format, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type AnalyzeResumeInput = z.infer<typeof AnalyzeResumeInputSchema>;

const AnalyzeResumeOutputSchema = z.object({
  analysisReport: z
    .string()
    .describe('The AI-generated analysis report of the resume.'),
});
export type AnalyzeResumeOutput = z.infer<typeof AnalyzeResumeOutputSchema>;

export async function analyzeResume(input: AnalyzeResumeInput): Promise<AnalyzeResumeOutput> {
  return analyzeResumeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeResumePrompt',
  input: {schema: AnalyzeResumeInputSchema},
  output: {schema: AnalyzeResumeOutputSchema},
  prompt: `You are a professional resume expert, skilled at providing actionable feedback on resumes.

  Analyze the provided resume and provide feedback based on the following criteria. For each section, write in three parts:

  1. Analysis
  2. Action Point
  3. Why It’s Important for You

  Sections:
  1. Overall Impression
  2. Contact Information Analysis
  3. Relevant Skills Analysis
  4. Professional Summary Analysis
  5. Work Experience Analysis
  6. Achievement Analysis
  7. Education Analysis
  8. Organizational Activities Analysis
  9. Consistent & Error-free Writing Analysis
  10. Additional Section Recommendation
  11. Tailored Content
  12. Keywords Analysis
  13. Career Recommendation

  Here is the resume:
  {{media url=resumeDataUri}}`,
});

const analyzeResumeFlow = ai.defineFlow(
  {
    name: 'analyzeResumeFlow',
    inputSchema: AnalyzeResumeInputSchema,
    outputSchema: AnalyzeResumeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
