'use client';

import { useState } from 'react';
import { Check, Download, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { letterTemplates, templateGroups } from '@/lib/letters';
import { clean, limits } from '@/lib/limits';
import { cn } from '@/lib/utils';
import type { LetterDetails } from '@/lib/types';
import { LogoUpload } from './logo-upload';
import { SignaturePad } from './signature-pad';


interface LetterFormProps {
  details: LetterDetails;
  setDetails: React.Dispatch<React.SetStateAction<LetterDetails>>;
  signature: string | null;
  setSignature: React.Dispatch<React.SetStateAction<string | null>>;
  handleDownload: () => Promise<void>;
  isDownloading: boolean;
  onPickTemplate: (name: string) => void;
  stillNeeded: string[];
  optIn: boolean;
  setOptIn: (optIn: boolean) => void;
}

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <section className="border-b py-6 first:pt-0 space-y-4" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="flex items-center gap-3 text-base font-bold">
        <span className={cn('flex h-7 w-7 items-center justify-center rounded-full text-sm', done ? 'bg-primary text-primary-foreground' : 'border')}>
          {done ? <Check className="h-4 w-4" aria-label="Done" /> : n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function LetterForm({ details, setDetails, signature, setSignature, handleDownload, isDownloading, onPickTemplate, stillNeeded, optIn, setOptIn }: LetterFormProps) {
  const current = letterTemplates.find((t) => t.body === details.letterBody);
  const [group, setGroup] = useState(templateGroups[0]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDetails((prev) => ({ ...prev, [e.target.name]: clean(e.target.name, e.target.value) }));
  };

  const field = (id: keyof LetterDetails, label: string, placeholder: string, required = false, className = '') => (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Input id={id} name={id} maxLength={limits[id as keyof typeof limits]?.max}
        type={id === 'employeeEmail' ? 'email' : id === 'employeePhone' ? 'tel' : 'text'} value={details[id] ?? ''} onChange={handleChange} placeholder={placeholder} required={required} />
    </div>
  );

  return (
    <div>
      <Step n={1} title="Pick a letter" done={!!details.letterBody}>
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Kind of letter">
          {templateGroups.map((g) => (
            <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}
              className={cn('flex-auto rounded-md px-3 py-1.5 text-sm', g === group ? 'bg-card font-bold shadow-sm' : 'text-muted-foreground')}>
              {g}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {letterTemplates.filter((t) => t.group === group).map((t) => (
            <button key={t.name} type="button" aria-pressed={t === current} onClick={() => onPickTemplate(t.name)}
              className={cn('rounded-lg border px-3 py-2.5 text-left text-sm', t === current ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-primary')}>
              {t.name}
            </button>
          ))}
        </div>
      </Step>

      <Step n={2} title="Your company" done={!!details.companyName && !!details.companyAddress}>
        <LogoUpload logo={details.companyLogo} setLogo={(companyLogo) => setDetails((prev) => ({ ...prev, companyLogo }))} />
        {field('companyName', 'Company name', 'Texodus Tech Solutions', true)}
        {field('companyAddress', 'Company address', '123 Business Rd, Suite 100, City', true)}
      </Step>

      <Step n={3} title="From and to" done={!!(details.employeeName && details.employeeTitle && details.employeeEmail && details.employerName && details.employerDesignation)}>
        <div className="grid gap-3 sm:grid-cols-2">
          {field('employeeName', 'Your name', 'John Doe', true)}
          {field('employeeTitle', 'Your title', 'CEO', true)}
          {field('employeeEmail', 'Your email', 'you@example.com', true, 'sm:col-span-2')}
          {field('employeePhone', 'Your phone', 'Optional')}
          {field('employeeWebsite', 'Your website', 'Optional')}
          {field('employerName', 'Recipient name', 'Jane Smith', true)}
          {field('employerDesignation', 'Recipient role', 'Software Engineer', true)}
        </div>
      </Step>

      <Step n={4} title="Words and style" done={!!details.letterBody}>
        <div className="space-y-1.5">
          <Label htmlFor="letterBody">Letter text<span className="text-destructive"> *</span></Label>
          <Textarea id="letterBody" name="letterBody" value={details.letterBody} onChange={handleChange} rows={9} required maxLength={limits.letterBody.max}
            placeholder="Pick a letter above or type your own. [Recipient Name], [Company Name] and [Date] fill in automatically." />
          <p className="text-right text-xs text-muted-foreground">{details.letterBody.length} / {limits.letterBody.max}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['classic', 'modern', 'minimal'] as const).map((design) => (
            <Button key={design} type="button" size="sm" className="capitalize" aria-pressed={details.design === design}
              variant={details.design === design ? 'default' : 'outline'} onClick={() => setDetails((prev) => ({ ...prev, design }))}>
              {design}
            </Button>
          ))}
          <Label htmlFor="accent" className="ml-auto">Accent</Label>
          <input id="accent" name="accent" type="color" value={details.accent} onChange={handleChange} className="h-9 w-12 rounded border bg-transparent" />
        </div>
      </Step>

      <Step n={5} title="Sign it" done={!!signature}>
        <SignaturePad signature={signature} setSignature={setSignature} employeeName={details.employeeName} />
      </Step>

      {/* Unticked by default: only a tick is permission to email offers. */}
      <label className="flex items-start gap-3 py-4 text-sm">
        <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
        <span>Email me offers from Texodus at the address above. Optional; reply to any email to stop.</span>
      </label>

      {/* Stays on screen so the next thing to do is always visible. */}
      <div className="sticky bottom-0 z-10 space-y-2 border-t bg-card py-3">
        <Button onClick={handleDownload} disabled={isDownloading} size="lg" className="w-full h-12 font-bold">
          {isDownloading ? <Loader2 className="animate-spin" /> : <Download />}
          Generate & Download PDF
        </Button>
        <p className="truncate text-sm text-muted-foreground" aria-live="polite">
          {stillNeeded.length ? `${stillNeeded.length} to go: ${stillNeeded.join(', ')}` : 'Ready to download.'}
        </p>
      </div>
    </div>
  );
}
