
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
  jobDescription: z.string().optional().describe("The user-provided job description to compare the resume against."),
});
export type AnalyzeResumeInput = z.infer<typeof AnalyzeResumeInputSchema>;

const SectionSchema = z.object({
    title: z.string().describe("The title of the analysis section"),
    analysis: z.string().describe("The analysis of this section. Keep it brief and encouraging."),
    actionPoint: z.string().describe("A clear, actionable tip for improvement. Use bullet points if needed. If no improvement is needed, write 'Tidak perlu perbaikan'."),
});

const AnalyzeResumeOutputSchema = z.object({
  rating: z.number().min(1).max(5).describe("A rating of the resume quality from 1 to 5 stars, where 5 is best."),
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

{{#if jobDescription}}
The user has provided a job description. Your primary goal is to analyze how well the CV matches this specific job. All feedback, especially on Skills, Work Experience, and Professional Summary, must be tailored to the requirements mentioned in the job description.
Here is the job description:
---
{{{jobDescription}}}
---
{{else}}
You will provide a general analysis of the CV.
{{/if}}

Crucial Rules:
- First, provide an overall rating from 1 to 5 stars based on the resume's quality, where 5 is excellent. {{#if jobDescription}}The rating should reflect how well the CV matches the job description.{{/if}}
- If the document is NOT a CV/resume, return a rating of 1 and an empty array [] for the analysis report. Don't try to analyze it.
- If it is analyzable, for each section provide:
  1. title: Section name
  2. analysis: A short, positive evaluation (1-2 sentences). Be appreciative of good work.
  3. actionPoint: A clear, practical suggestion with examples for improvement. If it's already great, just write "Tidak perlu perbaikan".
- Remember: A good CV must be ATS-friendly (Applicant Tracking System friendly). You must always check whether the CV is ATS-compliant or not. If it’s not, provide concrete suggestions to fix it (e.g., avoid tables/graphics, use bullet points, keep formatting simple, add relevant keywords from job descriptions).
- All feedback and suggestions should always consider ATS compliance. Even if a section is already strong, highlight its ATS strengths.

Sections to Analyze:
1. First Impression (Kesan Pertama) - For this section, make the title is a fun and catchy (eg. Kesan Pertama: Wow!, Kesan Pertama: Keren Banget, Kesan Pertama: Mantap!)
2. Contact Info (Info Kontak)
3. Skills & Keywords (Keterampilan) {{#if jobDescription}} - Crucially, analyze keyword alignment with the job description.{{/if}}
4. Professional Summary (Ringkasan Profesional) {{#if jobDescription}} - Analyze how well it's tailored to the job.{{/if}}
5. Work Experience (Pengalaman Kerja) {{#if jobDescription}} - Analyze relevance and impact in the context of the job description.{{/if}}
6. Achievements / Impact (Prestasi)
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
