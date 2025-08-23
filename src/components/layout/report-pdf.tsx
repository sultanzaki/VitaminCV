
"use client";

import { ReactNode, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { AnalyzeResumeOutput } from '@/ai/flows/analyze-resume';
import { Loader2 } from 'lucide-react';
import { StarIcon } from '../ui/star-icon';
import { Button } from '../ui/button';

interface ReportPDFProps {
    analysis: AnalyzeResumeOutput;
    fileName?: string;
    children: ReactNode;
}

const StarRating = ({ rating }: { rating: number }) => (
  <div style={{ display: 'flex', gap: '4px' }}>
    {[...Array(5)].map((_, index) => (
      <StarIcon
        key={index}
        className={`w-8 h-8 ${index < rating ? 'text-yellow-400' : 'text-gray-300'}`}
        isFilled={index < rating}
      />
    ))}
  </div>
);

export function ReportPDF({ analysis, fileName = 'cv-analysis-report', children }: ReportPDFProps) {
    const [isGenerating, setIsGenerating] = useState(false);

    const generatePdf = async () => {
        setIsGenerating(true);
        const pdf = new jsPDF('p', 'pt', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const margin = 40;
        let y = margin;

        // --- Helper Functions ---
        const addWrappedText = (text: string, x: number, startY: number, maxWidth: number, options: any = {}) => {
            const lines = pdf.splitTextToSize(text, maxWidth);
            pdf.text(lines, x, startY, options);
            return startY + (lines.length * (options.fontSize || 12) * 1.2);
        };
        
        const checkPageBreak = (currentY: number, requiredHeight: number) => {
            if (currentY + requiredHeight > pdfHeight - margin) {
                pdf.addPage();
                return margin;
            }
            return currentY;
        };
        
        // --- Header ---
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(24);
        pdf.text('Laporan Analisis CV', pdfWidth / 2, y, { align: 'center' });
        y += 30;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.text(`Nama File: ${fileName}`, pdfWidth / 2, y, { align: 'center' });
        y += 20;
        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin, y, pdfWidth - margin, y);
        y += 30;

        // --- Rating ---
        const ratingElement = document.createElement('div');
        ratingElement.innerHTML = `
            <div style="font-family: helvetica; color: #333; text-align: center; border: 1px solid #ddd; padding: 15px; border-radius: 8px;">
                <h2 style="font-size: 16px; font-weight: bold; margin-bottom: 10px;">Rating Keseluruhan</h2>
                <div style="font-size: 24px; font-weight: bold; margin-bottom: 5px;">${analysis.rating} / 5</div>
            </div>
        `;
        document.body.appendChild(ratingElement);
        
        try {
            const canvas = await html2canvas(ratingElement, { scale: 2, useCORS: true, backgroundColor: null });
            const imgData = canvas.toDataURL('image/png');
            const imgWidth = 150;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', (pdfWidth - imgWidth) / 2, y);
            y += imgHeight + 30;
        } catch(e) {
            console.error("Error generating rating canvas", e);
        } finally {
            document.body.removeChild(ratingElement);
        }


        // --- Analysis Sections ---
        analysis.analysisReport.forEach(section => {
            y = checkPageBreak(y, 100);
            
            // Section Title
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(16);
            pdf.text(section.title, margin, y);
            y += 25;

            // Analysis
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(11);
            pdf.text('Analisis:', margin + 10, y);
            y += 18;
            pdf.setFont('helvetica', 'normal');
            y = addWrappedText(section.analysis, margin + 10, y, pdfWidth - (margin * 2) - 10, { fontSize: 11 });
            y += 20;

            // Action Point
            if (section.actionPoint && section.actionPoint !== "Tidak perlu perbaikan") {
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(11);
                pdf.text('Saran Aksi:', margin + 10, y);
                y += 18;
                pdf.setFont('helvetica', 'normal');
                y = addWrappedText(section.actionPoint.replace(/•/g, '\n•'), margin + 10, y, pdfWidth - (margin * 2) - 10, { fontSize: 11 });
                y += 10;
            }
            
            y += 20; // Space between sections
        });

        // --- Footer ---
        pdf.setFontSize(8);
        pdf.text(`Dihasilkan oleh CV Buddy - ${new Date().toLocaleDateString('id-ID')}`, pdfWidth / 2, pdfHeight - 20, { align: 'center' });

        // --- Save PDF ---
        pdf.save(`${fileName.replace('.pdf', '')}-report.pdf`);
        setIsGenerating(false);
    };
    
    const Trigger = () => (
        <div onClick={generatePdf} className="w-full">
            {isGenerating ? (
                <Button size="lg" disabled className="w-full rounded-lg text-lg font-bold border-2 shadow-retro-sm">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sedang membuat PDF...
                </Button>
            ) : (
                children
            )}
        </div>
    );
    
    return <Trigger />;
}
