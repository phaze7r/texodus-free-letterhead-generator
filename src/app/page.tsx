'use client';

import { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

import { LetterForm } from '@/components/letter-form';
import { LetterPreview } from '@/components/letter-preview';
import { LetterHero } from '@/components/letter-hero';
import { useTemplatePick } from '@/components/use-template-pick';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { LetterDetails } from '@/lib/types';
import { fillLetter, unfilled } from '@/lib/letters';
import { getSiteSettings, type SiteSettings } from '@/lib/content';
import { supabase } from '@/lib/supabase';
import { StatsBanner } from '@/components/stats-banner';
import { useToast } from '@/hooks/use-toast';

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
  const { pick, dialog } = useTemplatePick(details.letterBody, (letterBody) => setDetails((prev) => ({ ...prev, letterBody })));

  const missingFields = requiredFields.filter((field) => !details[field.key as keyof LetterDetails]);
  const stillNeeded = [...missingFields.map((f) => f.label), ...(signature ? [] : ['Signature']), ...unfilled(fillLetter(details, date)).filter(() => !missingFields.length)];

  function loadFromHero(name: string) {
    pick(name);
    document.getElementById('editor')!.scrollIntoView({ behavior: 'smooth' });
  }

  const handleDownload = async () => {
    // Validation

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
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 py-8 md:py-14">
      {dialog}
      <LetterHero onUse={loadFromHero} />

      <img src="/photos/desk.jpg" alt="" width={1920} height={823} loading="lazy" className="mb-12 md:mb-20 w-full rounded-xl object-cover aspect-[16/9] md:aspect-[21/9] object-right" />

      <section id="editor" className="scroll-mt-24 rounded-xl border bg-card p-3 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          <div className="md:col-span-2 min-w-0">
            {/* On phones the preview sits below the long form. */}
            <Button variant="outline" className="w-full mb-4 md:hidden" onClick={() => document.getElementById('preview')!.scrollIntoView({ behavior: 'smooth' })}>
              See preview
            </Button>
            <LetterForm
              details={details}
              setDetails={setDetails}
              signature={signature}
              setSignature={setSignature}
              handleDownload={handleDownload}
              isDownloading={isDownloading}
              onPickTemplate={pick}
              stillNeeded={stillNeeded}
            />
          </div>
          <div id="preview" className="md:col-span-3 min-w-0 scroll-mt-24">
            {/* Stays in view while the form scrolls; narrow enough to fit the window's height. */}
            <div className="md:sticky md:top-24 mx-auto w-full shadow-lg md:max-w-[calc((100vh-8rem)*0.707)]">
              <LetterPreview ref={letterRef} details={details} signature={signature} date={date} />
            </div>
          </div>
        </div>
      </section>

      {settings?.showCounter && (
        <StatsBanner total={settings.totalGenerated} />
      )}
    </div>
  );
}
