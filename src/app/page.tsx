'use client';

import { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

import { LetterForm } from '@/components/letter-form';
import { LetterPreview, HEIGHT as A4_HEIGHT } from '@/components/letter-preview';
import { HomeCopy } from '@/components/home-copy';
import { useTemplatePick } from '@/components/use-template-pick';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { LetterDetails } from '@/lib/types';
import { fillLetter, unfilled } from '@/lib/letters';
import { getSiteSettings, type SiteSettings } from '@/lib/content';
import { supabase } from '@/lib/supabase';
import { captchaToken } from '@/lib/captcha';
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
  const [optIn, setOptIn] = useState(false);

  useEffect(() => {
    setDate(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
    getSiteSettings().then(setSettings).catch(console.error);
  }, []);

  const { toast } = useToast();
  const { pick, dialog } = useTemplatePick(details.letterBody, (letterBody) => setDetails((prev) => ({ ...prev, letterBody })));

  const missingFields = requiredFields.filter((field) => !details[field.key as keyof LetterDetails]);
  const stillNeeded = [...missingFields.map((f) => f.label), ...(signature ? [] : ['Signature']), ...unfilled(fillLetter(details, date)).filter(() => !missingFields.length)];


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

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(details.employeeEmail)) {
      toast({ variant: 'destructive', title: 'Check your email', description: 'Enter an address like you@example.com.' });
      return;
    }

    const element = letterRef.current;
    if (!element) return;

    // Line breaks can overflow the page well within the character limit.
    if (element.offsetHeight > A4_HEIGHT + 1) {
      toast({ variant: 'destructive', title: 'Letter is too long', description: 'It must fit on one page. Shorten the text or remove some blank lines.' });
      return;
    }
    
    setIsDownloading(true);
    
    try {
        // Logged in the background: neither it nor its bot check may delay the download.
        const { companyName, employeeName, employeeEmail, employeeWebsite } = details;
        captchaToken()
            .then((captcha) => supabase().rpc('log_letter_checked', {
                company_name: companyName,
                employee_name: employeeName,
                employee_email: employeeEmail,
                employee_website: employeeWebsite || null,
                captcha,
                marketing_opt_in: optIn,
            }))
            .then(({ error }) => { if (error) throw error; })
            .catch((error) => console.error('Failed to log letter:', error));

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
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      {dialog}
      <div className="mb-6 md:mb-8 space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Free Online Letterhead Generator</h1>
        <p className="text-muted-foreground">Pick a letter, fill in the blanks, sign and download. No account needed.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,440px)_1fr] gap-6 items-stretch">
        <div className="min-w-0 rounded-xl border bg-card p-4 sm:p-6">
          <LetterForm
            details={details}
            setDetails={setDetails}
            signature={signature}
            setSignature={setSignature}
            handleDownload={handleDownload}
            isDownloading={isDownloading}
            onPickTemplate={pick}
            stillNeeded={stillNeeded}
            optIn={optIn}
            setOptIn={setOptIn}
          />
        </div>
        <div className="min-w-0 rounded-xl bg-muted p-3 sm:p-6">
          {/* Stays in view while the form scrolls; narrow enough to fit the window's height. */}
          <div className="lg:sticky lg:top-24 mx-auto w-full shadow-md lg:max-w-[calc((100vh-9rem)*0.707)]">
            <LetterPreview ref={letterRef} details={details} signature={signature} date={date} />
          </div>
        </div>
      </div>

      {settings?.showCounter && (
        <StatsBanner total={settings.totalGenerated} />
      )}

      <HomeCopy />

      <img src="/photos/desk.jpg" alt="" width={1600} height={700} loading="lazy" className="mt-14 h-40 sm:h-56 md:h-72 w-full rounded-xl object-cover" />
    </div>
  );
}
