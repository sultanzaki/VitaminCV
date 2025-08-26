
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
import { db } from '@/lib/db';

const AnalyzeResumeInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      'The resume document in PDF format, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  jobDescription: z.string().optional().describe("The user-provided job description to compare the resume against."),
  voucherCode: z.string().optional().describe("An optional voucher code to unlock the full analysis report."),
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
  // If a voucher code is provided, attempt to redeem it first.
  if (input.voucherCode) {
    const { data, error } = await db.rpc('redeem_voucher', { p_code: input.voucherCode.toUpperCase() });
    
    if (error || data !== 'Voucher redeemed successfully') {
      const errorMessage = data === 'Voucher not found' ? 'Voucher tidak valid.' 
                         : data === 'Voucher has no quota remaining' ? 'Voucher sudah habis atau kedaluwarsa.'
                         : 'Gagal memvalidasi voucher.';
      throw new Error(errorMessage);
    }
    // If successful, proceed to the full analysis flow.
    return analyzeResumeFlow(input);
  } else {
    // If no voucher, run the preview analysis.
    return analyzeResumePreviewFlow(input);
  }
}

// Prompt for the FREE PREVIEW analysis
const previewPrompt = ai.definePrompt({
  name: 'analyzeResumePreviewPrompt',
  input: { schema: AnalyzeResumeInputSchema },
  output: { schema: AnalyzeResumeOutputSchema },
  prompt: `You are a friendly and cool career coach AI. Analyze the provided CV and return a PREVIEW report in JSON format.
All responses must be in Bahasa Indonesia.

You will only analyze the FIRST FOUR sections:
1. First Impression (Kesan Pertama) - Make the title fun and catchy (e.g., Kesan Pertama: Wow!, Kesan Pertama: Keren Banget).
2. Contact Info (Info Kontak)
3. Skills & Keywords (Keterampilan)
4. Professional Summary (Ringkasan Profesional)

Crucial Rules for PREVIEW:
- Provide an overall rating from 1 to 5 stars.
- For each of the four sections, provide 'title', 'analysis', and 'actionPoint'.
- For the 'actionPoint' of the last section (Ringkasan Profesional), instead of giving advice, write: "Buka laporan lengkap dengan voucher untuk melihat saran di bagian ini dan bagian lainnya!"
- If the document is NOT a CV/resume, return a rating of 1 and an empty array [] for the analysis report.
- After the four real sections, add dummy "locked" sections to the analysisReport array to show what's available in the full report. These sections should have an empty 'analysis' and 'actionPoint'. The titles must be exactly: "Pengalaman Kerja", "Prestasi", "Pendidikan", "Kualitas Tulisan", and "Kata Penutup".

Here's the CV to analyze:
{{media url=resumeDataUri}}`,
});

// Prompt for the FULL analysis (unlocked with voucher)
const fullPrompt = ai.definePrompt({
  name: 'analyzeResumeFullPrompt',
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
- For each section provide:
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
    // This flow is for the FULL analysis
    const {output} = await fullPrompt(input);
    if (!output) {
      throw new Error("The AI model did not return a response.");
    }
    return output;
  }
);

const analyzeResumePreviewFlow = ai.defineFlow(
  {
    name: 'analyzeResumePreviewFlow',
    inputSchema: AnalyzeResumeInputSchema,
    outputSchema: AnalyzeResumeOutputSchema,
  },
  async input => {
    // This flow is for the PREVIEW analysis
    const {output} = await previewPrompt(input);
    if (!output) {
      throw new Error("The AI model did not return a response.");
    }
    return output;
  }
);
