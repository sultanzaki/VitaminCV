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
    title: z.string().describe("The title of the analysis section. Make it sound fun and engaging."),
    analysis: z.string().describe("The analysis of this section. Keep it brief and encouraging."),
    actionPoint: z.string().describe("A clear, actionable tip for improvement. Use bullet points if needed. If no improvement is needed, write 'Tidak perlu perbaikan'."),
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
  input: { schema: AnalyzeResumeInputSchema },
  output: { schema: AnalyzeResumeOutputSchema },
  prompt: `You are a friendly and cool career coach AI, talking to a student. Your tone is super encouraging, fun, and a bit quirky.
Analyze the provided CV and return the results in JSON format. All responses must be in Bahasa Indonesia.

Crucial Rules:
- If the document is NOT a CV/resume, return an empty array [] in the output. Don't try to analyze it.
- If it is analyzable, for each section provide:
  1. title: A fun, catchy title for the section (e.g., "Kontak Kilat ⚡", "Jurus Sakti 🥋").
  2. analysis: A short, positive evaluation (1-2 sentences). Be appreciative of good work.
  3. actionPoint: A clear, practical suggestion with examples for improvement. If it's already great, just write "Tidak perlu perbaikan".

Sections to Analyze:
1. First Impression (Kesan Pertama)
2. Contact Info (Info Kontak)
3. Skills & Keywords (Keterampilan & Kata Kunci)
4. Professional Summary (Ringkasan Profesional)
5. Work Experience (Pengalaman Kerja)
6. Achievements / Impact (Prestasi / Dampak)
7. Education (Pendidikan)
8. Writing Quality (Kualitas Tulisan)
9. Final Words (Kata Penutup) - For this section, the 'analysis' should be career path recommendations and an encouraging sentence with a supportive emoji. The 'actionPoint' should be "Tidak perlu perbaikan".

If a section is strong, say so with enthusiasm!
Keep all output concise, clear, and immediately actionable.

Here's the CV to analyze:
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
