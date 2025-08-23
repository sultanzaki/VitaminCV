"use client"

import { useState, useRef, useEffect } from 'react';
import { pdfjs, Document, Page } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useResizeDetector } from 'react-resize-detector';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const options = {
  cMapUrl: '/cmaps/',
  cMapPacked: true,
  standardFontDataUrl: '/standard_fonts/',
};

interface PDFViewerProps {
  file: string;
}

export default function PDFViewer({ file }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const { width, ref } = useResizeDetector();

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };
  
  return (
    <div ref={ref} className="w-full">
      <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          options={options}
          className="flex justify-center"
          loading={<Loader2 className="h-8 w-8 animate-spin text-muted-foreground my-8" />}
          error={<Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Gagal Memuat Pratinjau</AlertTitle><AlertDescription>Tidak dapat menampilkan pratinjau PDF.</AlertDescription></Alert>}
        >
          <Page pageNumber={1} width={width} />
        </Document>
    </div>
  );
}
