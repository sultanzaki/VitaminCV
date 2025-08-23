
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
        const margin = 40;
        let y = 0;

        // --- Helper Functions ---
        const addWrappedText = (text: string, x: number, startY: number, maxWidth: number, options: any = {}) => {
            const lines = pdf.splitTextToSize(text, maxWidth);
            pdf.text(lines, x, startY, options);
            return startY + (lines.length * (options.fontSize || 12) * 1.2);
        };
        
        const checkPageBreak = (currentY: number, requiredHeight: number) => {
            if (currentY + requiredHeight > pdf.internal.pageSize.getHeight() - margin) {
                pdf.addPage();
                return margin;
            }
            return currentY;
        };

        // --- Header ---
        pdf.setFillColor(24, 32, 49); // Dark blue background
        pdf.rect(0, 0, pdfWidth, 100, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(28);
        pdf.setTextColor(255, 255, 255);
        pdf.text('Laporan Analisis CV', pdfWidth / 2, 60, { align: 'center' });
        y = 100;
        
        // --- Filename ---
        y += 30;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Laporan untuk file: ${fileName}`, margin, y);
        y += 20;

        // --- Rating ---
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(16);
        pdf.setTextColor(24, 32, 49);
        pdf.text('Rating Keseluruhan', margin, y);
        y += 25;
        
        const ratingText = `${analysis.rating} / 5 Bintang`;
        const ratingColor = analysis.rating <= 2 ? '#ef4444' : analysis.rating <= 4 ? '#3b82f6' : '#f9c851';
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(20);
        pdf.setTextColor(ratingColor);
        pdf.text(ratingText, margin, y);
        y += 40;

        pdf.setDrawColor(230, 230, 230);
        pdf.line(margin, y, pdfWidth - margin, y);
        y += 20;


        // --- Analysis Sections ---
        analysis.analysisReport.forEach((section, index) => {
            const requiredHeight = 100; // Estimated height for a section
            y = checkPageBreak(y, requiredHeight);
            
            // Section Card
            pdf.setFillColor(250, 250, 250); // Light gray background for card
            pdf.setDrawColor(220, 220, 220);
            
            let tempY = y;

            // Calculate height of the card
            let cardContentHeight = 0;
            const titleLines = pdf.splitTextToSize(section.title, pdfWidth - (margin * 2) - 30);
            cardContentHeight += (titleLines.length * 16 * 1.2) + 40;

            const analysisLines = pdf.splitTextToSize(section.analysis, pdfWidth - (margin * 2) - 50);
            cardContentHeight += (analysisLines.length * 11 * 1.2) + 30;

            if (section.actionPoint && section.actionPoint !== "Tidak perlu perbaikan") {
                const actionLines = pdf.splitTextToSize(section.actionPoint.replace(/•/g, '\n•'), pdfWidth - (margin * 2) - 50);
                cardContentHeight += (actionLines.length * 11 * 1.2) + 30;
            }

            y = checkPageBreak(y, cardContentHeight);

            pdf.roundedRect(margin, y, pdfWidth - (margin * 2), cardContentHeight, 5, 5, 'FD');
            tempY = y + 25;

            // Section Title
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(16);
            pdf.setTextColor(24, 32, 49);
            pdf.text(section.title, margin + 15, tempY);
            tempY += 30;

            // Analysis
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(11);
            pdf.setTextColor(100, 100, 100);
            pdf.text('Analisis:', margin + 25, tempY);
            tempY += 18;
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(50, 50, 50);
            tempY = addWrappedText(section.analysis, margin + 25, tempY, pdfWidth - (margin * 2) - 50, { fontSize: 11 });
            tempY += 20;

            // Action Point
            if (section.actionPoint && section.actionPoint !== "Tidak perlu perbaikan") {
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(11);
                pdf.setTextColor(100, 100, 100);
                pdf.text('Saran Aksi:', margin + 25, tempY);
                tempY += 18;
                pdf.setFont('helvetica', 'normal');
                pdf.setTextColor(50, 50, 50);
                tempY = addWrappedText(section.actionPoint.replace(/•/g, '\n•'), margin + 25, tempY, pdfWidth - (margin * 2) - 50, { fontSize: 11 });
            }
            
            y += cardContentHeight + 20; // Space between sections
        });

        // --- Footer ---
        const pageCount = pdf.internal.pages.length;
        for(let i = 1; i <= pageCount; i++) {
            pdf.setPage(i);
            pdf.setFontSize(8);
            pdf.setTextColor(150, 150, 150);
            pdf.text(`Dihasilkan oleh CV Buddy - ${new Date().toLocaleDateString('id-ID')}`, pdfWidth / 2, pdf.internal.pageSize.getHeight() - 20, { align: 'center' });
             pdf.text(`Halaman ${i} dari ${pageCount}`, pdf.internal.pageSize.getWidth() - margin, pdf.internal.pageSize.getHeight() - 20);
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
