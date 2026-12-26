'use client';

import { useState } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { letterTemplates } from '@/lib/letters';

const groups = [...new Set(letterTemplates.map((t) => t.group))];

export function TemplatePicker({ body, onPick }: { body: string; onPick: (body: string) => void }) {
  const [pending, setPending] = useState<string | null>(null);
  const current = letterTemplates.find((t) => t.body === body);

  function pick(name: string) {
    const next = letterTemplates.find((t) => t.name === name)!.body;
    // Only ask when there is text of the writer's own to lose.
    if (body.trim() && !current) setPending(next);
    else onPick(next);
  }

  return (
    <>
      <Select value={current?.name ?? ''} onValueChange={pick}>
        <SelectTrigger aria-label="Letter template">
          <SelectValue placeholder="Choose a template" />
        </SelectTrigger>
        <SelectContent>
          {groups.map((group) => (
            <SelectGroup key={group}>
              <SelectLabel>{group}</SelectLabel>
              {letterTemplates.filter((t) => t.group === group).map((t) => (
                <SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your letter text?</AlertDialogTitle>
            <AlertDialogDescription>The template will overwrite what you have written.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my text</AlertDialogCancel>
            <AlertDialogAction onClick={() => onPick(pending!)}>Replace</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
