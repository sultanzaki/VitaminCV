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

const SectionSchema = z.object({
    title: z.string().describe("The title of the analysis section."),
    analysis: z.string().describe("The analysis of this section."),
    actionPoint: z.string().describe("The suggested action point for this section."),
    whyImportant: z.string().describe("The explanation of why this section is important."),
});

const AnalyzeResumeOutputSchema = z.object({
  analysisReport: z
    .array(SectionSchema)
    .describe('The AI-generated analysis report of the resume, structured as an array of sections.'),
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

  Analyze the provided resume and provide feedback based on the following criteria. For each section, provide a title, analysis, action point, and why it's important. Return the entire analysis as a single JSON object that conforms to the output schema.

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
    if (!output) {
      throw new Error("The AI model did not return a response.");
    }
    return output;
  }
);
