
"use client";

import { ReactNode, useState } from 'react';
import jsPDF from 'jspdf';
import { AnalyzeResumeOutput } from '@/ai/flows/analyze-resume';
import { Loader2 } from 'lucide-react';
import { Button } from '../ui/button';

interface ReportPDFProps {
    analysis: AnalyzeResumeOutput;
    fileName?: string;
    children: ReactNode;
}

export function ReportPDF({ analysis, fileName = 'cv-analysis-report', children }: ReportPDFProps) {
    const [isGenerating, setIsGenerating] = useState(false);

    const generatePdf = async () => {
        setIsGenerating(true);
        const pdf = new jsPDF('p', 'pt', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const margin = 40;
        const contentWidth = pdfWidth - margin * 2;
        let y = margin;

        const checkPageBreak = (currentY: number, requiredHeight: number = 20) => {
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
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Laporan untuk file: ${fileName}`, margin, y);
        y += 15;
        pdf.text(`Tanggal Analisis: ${new Date().toLocaleDateString('id-ID')}`, margin, y);
        y += 30;

        pdf.setDrawColor(220, 220, 220);
        pdf.line(margin, y, pdfWidth - margin, y);
        y += 30;
        
        // --- Rating ---
        y = checkPageBreak(y);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(16);
        pdf.setTextColor(0, 0, 0);
        pdf.text('Rating Keseluruhan:', margin, y);
        y += 25;
        
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(18);
        const ratingText = `${analysis.rating} / 5 Bintang`;
        const ratingColor = analysis.rating <= 2 ? '#ef4444' : analysis.rating <= 4 ? '#3b82f6' : '#f9c851';
        pdf.setTextColor(ratingColor);
        pdf.text(ratingText, margin, y);
        y += 40;

        // --- Analysis Sections ---
        analysis.analysisReport.forEach((section, index) => {
            y = checkPageBreak(y, 60);

            // Section Title
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(14);
            pdf.setTextColor(0, 0, 0);
            const titleLines = pdf.splitTextToSize(section.title, contentWidth);
            pdf.text(titleLines, margin, y);
            y += (titleLines.length * 14) + 10;
            
            // Analysis
            y = checkPageBreak(y);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(11);
            pdf.setTextColor(100, 100, 100);
            pdf.text('Analisis:', margin, y);
            y += 20;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(11);
            pdf.setTextColor(50, 50, 50);
            const analysisLines = pdf.splitTextToSize(section.analysis, contentWidth);
            pdf.text(analysisLines, margin, y);
            y += (analysisLines.length * 11 * 1.2) + 20;

            // Action Point
            if (section.actionPoint && section.actionPoint !== "Tidak perlu perbaikan") {
                y = checkPageBreak(y);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(11);
                pdf.setTextColor(100, 100, 100);
                pdf.text('Saran Aksi:', margin, y);
                y += 20;

                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(11);
                pdf.setTextColor(50, 50, 50);
                
                const actionItems = section.actionPoint.split(/\n-|\*|•/).filter(item => item.trim() !== '');

                actionItems.forEach(item => {
                    const trimmedItem = item.trim();
                    if (trimmedItem) {
                        const itemLines = pdf.splitTextToSize(trimmedItem, contentWidth - 20); // Indent for bullet
                        y = checkPageBreak(y, itemLines.length * 11 * 1.2);
                        pdf.text('•', margin + 10, y, { baseline: 'top' });
                        pdf.text(itemLines, margin + 25, y, { baseline: 'top' });
                        y += (itemLines.length * 11 * 1.2) + 5;
                    }
                });
            }
            
            // Add a separator line if it's not the last section
            if (index < analysis.analysisReport.length - 1) {
              y += 20;
              y = checkPageBreak(y);
              pdf.setDrawColor(240, 240, 240);
              pdf.line(margin, y, pdfWidth - margin, y);
              y += 20;
            }
        });

        // --- Footer ---
        const pageCount = pdf.internal.pages.length;
        for(let i = 1; i <= pageCount; i++) {
            pdf.setPage(i);
            pdf.setFontSize(8);
            pdf.setTextColor(150, 150, 150);
            const footerY = pdf.internal.pageSize.getHeight() - 20;
            pdf.text(`Dihasilkan oleh VitaminCV`, margin, footerY);
            pdf.text(`Halaman ${i} dari ${pageCount}`, pdfWidth - margin, footerY, { align: 'right' });
        }

        // --- Save PDF ---
        pdf.save(`${fileName?.replace('.pdf', '')}-report.pdf`);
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
