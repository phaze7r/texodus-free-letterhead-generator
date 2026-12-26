'use client';

import { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

import { LetterForm } from '@/components/letter-form';
import { LetterPreview } from '@/components/letter-preview';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { LetterDetails } from '@/lib/types';
import { fillLetter, unfilled } from '@/lib/letters';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getSiteSettings, type SiteSettings } from '@/lib/content';
import { supabase } from '@/lib/supabase';
import { StatsBanner } from '@/components/stats-banner';
import { useToast } from '@/hooks/use-toast';

const initialDetails: LetterDetails = {
  companyName: '',
  companyAddress: '',
  companyLogo: null,
  letterBody: '',
  employeeName: '',
  employeeTitle: '',
  employeeEmail: '',
  employeePhone: '',
  employeeWebsite: '',
  employerName: '',
  employerDesignation: '',
  design: 'classic',
  accent: '#30363E',
};

export default function LetterGeneratorPage() {
  const [details, setDetails] = useState<LetterDetails>(initialDetails);
  const [signature, setSignature] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);
  
  // Fetch stats on client side or pass as prop
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // Set in the browser: a date rendered at build time would go stale.
  const [date, setDate] = useState('');

  useEffect(() => {
    setDate(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
    getSiteSettings().then(setSettings).catch(console.error);
  }, []);

  const { toast } = useToast();

  const handleDownload = async () => {
    // Validation
    const requiredFields = [
      { key: 'companyName', label: 'Company Name' },
      { key: 'companyAddress', label: 'Company Address' },
      { key: 'employeeName', label: 'Your Name' },
      { key: 'employeeTitle', label: 'Your Title' },
      { key: 'employeeEmail', label: 'Your Email' },
      { key: 'letterBody', label: 'Letter Body' },
      { key: 'employerName', label: 'Recipient Name' },
      { key: 'employerDesignation', label: 'Recipient Designation' },
    ];

    const missingFields = requiredFields.filter(field => !details[field.key as keyof LetterDetails]);

    if (missingFields.length > 0) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: `Please fill in the following required fields: ${missingFields.map(f => f.label).join(', ')}`,
      });
      return;
    }

    if (!signature) {
      toast({
        variant: 'destructive',
        title: 'Signature Required',
        description: 'Please add your signature before downloading.',
      });
      return;
    }

    const brackets = unfilled(fillLetter(details, date));
    if (brackets.length) {
      toast({
        variant: 'destructive',
        title: 'Finish your letter',
        description: `Replace these first: ${brackets.join(', ')}`,
      });
      return;
    }

    const element = letterRef.current;
    if (!element) return;
    
    setIsDownloading(true);
    
    try {
        // Logging must never stop someone from getting their letter.
        try {
            const { error } = await supabase().rpc('log_letter', {
                company_name: details.companyName,
                employee_name: details.employeeName,
                employee_email: details.employeeEmail,
                employee_website: details.employeeWebsite || null,
            });
            if (error) throw error;
        } catch (error) {
            console.error('Failed to log letter:', error);
        }

        const canvas = await html2canvas(element as HTMLElement, {
            scale: 3,
            useCORS: true,
            backgroundColor: '#ffffff',
            // Capture at full A4 size, not the scaled-down preview.
            onclone: (_, clone) => { clone.parentElement!.style.transform = 'none'; },
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: 'a4'
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        const canvasAspectRatio = canvas.width / canvas.height;
        let finalWidth = pdfWidth;
        let finalHeight = finalWidth / canvasAspectRatio;

        if (finalHeight > pdfHeight) {
          finalHeight = pdfHeight;
          finalWidth = finalHeight * canvasAspectRatio;
        }

        const xOffset = (pdfWidth - finalWidth) / 2;
        const yOffset = 0;

        pdf.addImage(imgData, 'JPEG', xOffset, yOffset, finalWidth, finalHeight);
        pdf.save('letterhead.pdf');
    } catch (error) {
        console.error("Failed to generate PDF", error);
    } finally {
        setIsDownloading(false);
    }
  };

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 py-6 md:py-12">
      <div className="max-w-4xl mx-auto text-center mb-12 space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground font-headline">
            Free Online Letterhead Generator
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Create professional, customized business letterheads in minutes. 
            Upload your logo, add your details, and download a print-ready PDF—completely for free.
        </p>
      </div>

      <Card>
          <CardHeader className="px-3 sm:px-6">
              <CardTitle className="font-headline text-center md:text-left">Configure Your Letterhead</CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
              <div className="md:col-span-2 min-w-0">
                {/* On phones the preview sits below the long form. */}
                <Button variant="outline" className="w-full mb-4 md:hidden" onClick={() => letterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  See preview
                </Button>
                <LetterForm
                  details={details}
                  setDetails={setDetails}
                  signature={signature}
                  setSignature={setSignature}
                  handleDownload={handleDownload}
                  isDownloading={isDownloading}
                />
              </div>
              <div className="md:col-span-3 flex justify-center md:justify-start">
                <div className="w-full min-w-0 max-w-full md:max-w-3xl shadow-lg">
                    <LetterPreview ref={letterRef} details={details} signature={signature} date={date} />
                </div>
              </div>
            </div>
          </CardContent>
      </Card>

      {settings?.showCounter && (
        <StatsBanner total={settings.totalGenerated} />
      )}
    </div>
  );
}
