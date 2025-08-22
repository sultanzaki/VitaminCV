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
  input: { schema: AnalyzeResumeInputSchema },
  output: { schema: AnalyzeResumeOutputSchema },
  prompt: `Anda adalah seorang ahli resume profesional.
Analisis CV yang diberikan dan kembalikan hasilnya dalam format JSON. Semua respons harus dalam Bahasa Indonesia.

Aturan penting:
- Jika dokumen yang diberikan BUKAN CV/resume, kembalikan array kosong [] pada output. Jangan coba-coba menganalisis.
- Jika dokumen dapat dianalisis, untuk setiap bagian berikan:
  1. title: Nama bagian
  2. analysis: Evaluasi singkat (1-2 kalimat). Ini bisa bersifat apresiatif jika sudah baik.
  3. actionPoint: Saran praktis yang jelas dengan contoh untuk perbaikan. Jika tidak perlu perbaikan, tulis "Tidak perlu perbaikan".

Bagian yang akan dianalisis:
1. Kesan Umum
2. Informasi Kontak
3. Keterampilan & Kata Kunci
4. Ringkasan Profesional
5. Pengalaman Kerja
6. Prestasi / Dampak
7. Pendidikan
8. Kualitas Bahasa & Penulisan
9. Kesimpulan (Bagian ini tidak perlu diberikan actionPoint, isi bagian analysis adalah rekomendasi bidang pekerjaan dan kalimat penyemangat dengan emoticon yang bersifat mendukung)

Jika suatu bagian sudah kuat, akuilah secara positif alih-alih mencari kritik yang tidak perlu.
Pastikan semua output ringkas, jelas, dan dapat ditindaklanjuti secara langsung.

Berikut adalah CV yang akan dianalisis:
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
