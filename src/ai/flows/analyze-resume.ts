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
    actionPoint: z.string().describe("The suggested action point for this section. Write 'No improvement needed' if it's already good."),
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
  prompt: `You are a professional resume expert.
Analyze the provided CV and return the result in JSON format.
For each section, provide:
1. title: The name of the section
2. analysis: A brief evaluation (1-2 sentences). This can be appreciative if it's already good.
3. actionPoint: A clear, practical suggestion with an example for improvement. If no improvement is needed, write "No improvement needed".

Sections to analyze:

1.  General Impression
2.  Contact Information
3.  Skills & Keywords
4.  Professional Summary
5.  Work Experience
6.  Achievements / Impact
7.  Education
8.  Language & Writing Quality
9.  Customization / Relevance
10. Recommendations

If a section is already strong, acknowledge it positively instead of looking for unnecessary criticism.
Ensure all output is concise, clear, and directly actionable.

Here is the CV to analyze:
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
