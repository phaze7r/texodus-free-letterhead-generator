'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';

import type { LetterDetails } from '@/lib/types';
import { fillLetter } from '@/lib/letters';
import { cn } from '@/lib/utils';

interface LetterPreviewProps {
  details: LetterDetails;
  signature: string | null;
  date: string;
}

// The letter is always laid out at A4 size (96 dpi) and only scaled down on screen,
// so the PDF looks the same from a phone and a desktop.
const WIDTH = 794;
export const HEIGHT = 1123;

// Plain <img> with max sizes: html2canvas does not honour object-fit.
/* eslint-disable @next/next/no-img-element */
export const LetterPreview = forwardRef<HTMLDivElement, LetterPreviewProps>(({ details, signature, date }, ref) => {
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 1, height: HEIGHT });

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const scale = Math.min(1, box.current!.clientWidth / WIDTH);
      setSize({ scale, height: sheet.current!.offsetHeight * scale });
    });
    observer.observe(box.current!);
    observer.observe(sheet.current!);
    return () => observer.disconnect();
  }, []);

  const { design, accent } = details;
  const modern = design === 'modern';
  const minimal = design === 'minimal';
  // Dark heading on a pale accent, white on a dark one.
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16));
  const pale = r * 0.299 + g * 0.587 + b * 0.114 > 150;

  const logo = details.companyLogo && (
    <img src={details.companyLogo} alt="Company logo" className="max-h-24 max-w-[180px] h-auto w-auto" />
  );

  return (
    <div ref={box} className="w-full overflow-hidden" style={{ height: size.height }}>
      <div ref={sheet} style={{ width: WIDTH, transform: `scale(${size.scale})`, transformOrigin: 'top left' }}>
        <div ref={ref} className="flex flex-col bg-white text-slate-900 font-sans cursor-pointer"
          // Click a part of the letter to jump to the field that changes it.
          onClick={(e) => {
            const field = (e.target as HTMLElement).closest<HTMLElement>('[data-field]')?.dataset.field;
            if (field) document.getElementById(field)?.focus();
          }} style={{ width: WIDTH, minHeight: HEIGHT }}>
          <header
            className={cn('flex items-center gap-6 px-14', modern ? cn('py-10', !pale && 'text-white') : 'pt-12 pb-8', minimal && 'flex-col text-center gap-3')}
            style={modern ? { background: accent } : design === 'classic' ? { borderBottom: `3px solid ${accent}` } : undefined}
          >
            {logo && <div className={cn('flex-shrink-0', modern && 'bg-white rounded-md p-2')}>{logo}</div>}
            <div className="min-w-0" data-field="companyName">
              <h2 className="text-4xl font-bold leading-tight break-words" style={minimal ? { color: accent } : undefined}>
                {details.companyName || 'Your Company'}
              </h2>
              <p className={cn('text-base mt-2', !modern ? 'text-slate-500' : pale ? 'text-slate-700' : 'text-white/80')}>
                {details.companyAddress || '123 Business Rd, Business City'}
              </p>
            </div>
          </header>

          <main className="flex-grow px-14 pt-10" data-field="letterBody">
            <div className="whitespace-pre-wrap break-words leading-relaxed text-slate-800 text-base">
              {fillLetter(details, date) || 'Pick a template or start writing your letter here.'}
            </div>
          </main>

          <footer className="flex justify-between items-end gap-6 px-14 pt-12 pb-12">
            <div>
              {signature && <img src={signature} alt="Signature" className="mb-3 max-h-20 max-w-[200px] h-auto w-auto" />}
              <p className="font-bold" data-field="employeeName">{details.employeeName || 'Your Name'}</p>
              <p className="text-sm text-slate-500" data-field="employeeTitle">{details.employeeTitle || 'Your Title'}</p>
            </div>
            <div className="text-right text-xs text-slate-500 space-y-1" data-field="employeeEmail">
              <p>{details.employeeEmail || 'youremail@example.com'}</p>
              {details.employeePhone && <p>{details.employeePhone}</p>}
              {details.employeeWebsite && <p>{details.employeeWebsite}</p>}
            </div>
          </footer>
          {modern && <div style={{ height: 10, background: accent }} />}
        </div>
      </div>
    </div>
  );
});
LetterPreview.displayName = 'LetterPreview';
