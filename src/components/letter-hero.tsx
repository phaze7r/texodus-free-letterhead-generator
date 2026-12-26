'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { fillLetter, letterTemplates, templateGroups } from '@/lib/letters';
import { cn } from '@/lib/utils';

const sample = {
  companyName: 'Your Company', employeeName: 'Your Name', employeeTitle: 'Director',
  employerName: 'Sam', employerDesignation: 'Designer',
} as const;

// Writes the chosen letter out on a sheet. A separate copy from the real preview,
// so a download can never catch it half written.
export function LetterHero({ onUse }: { onUse: (name: string) => void }) {
  const [group, setGroup] = useState(templateGroups[0]);
  const [name, setName] = useState(letterTemplates[0].name);
  const template = letterTemplates.find((t) => t.name === name)!;
  const text = fillLetter({ ...sample, letterBody: template.body } as never, 'Today');
  const [shown, setShown] = useState(text.length);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(text.length);
    setShown(0);
    const timer = setInterval(() => setShown((n) => {
      if (n >= text.length) clearInterval(timer);
      return n + 3;
    }), 20);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <section className="grid gap-8 md:grid-cols-2 md:items-center mb-12 md:mb-20">
      <div className="space-y-6 min-w-0">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.05] tracking-tight font-headline">
          Free Online Letterhead Generator
        </h1>
        <p className="text-lg text-muted-foreground max-w-md">
          Pick a letter, add your name and logo, sign it and download the PDF.
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1" role="group" aria-label="Kind of letter">
          {templateGroups.map((g) => (
            <button key={g} type="button" aria-pressed={g === group}
              onClick={() => { setGroup(g); setName(letterTemplates.find((t) => t.group === g)!.name); }}
              className={cn('py-1 border-b-2 text-sm font-bold', g === group ? 'border-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>
              {g}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {letterTemplates.filter((t) => t.group === group).map((t) => (
            <Button key={t.name} type="button" size="sm" aria-pressed={t.name === name}
              variant={t.name === name ? 'default' : 'outline'} onClick={() => setName(t.name)}>
              {t.name}
            </Button>
          ))}
        </div>
        <Button size="lg" onClick={() => onUse(name)}>Use this letter</Button>
      </div>

      <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
        <div className="absolute inset-0 -rotate-3 rounded-sm bg-white/60" />
        <div className="relative h-[420px] overflow-hidden rounded-sm bg-white p-7 sm:p-9 shadow-xl">
          {/* The fold from the Texodus mark. */}
          <div className="absolute right-0 top-0 h-14 w-14" style={{ background: 'linear-gradient(225deg, hsl(var(--background)) 50%, #30363E 50%)' }} />
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{text.slice(0, shown)}</p>
        </div>
      </div>
    </section>
  );
}
