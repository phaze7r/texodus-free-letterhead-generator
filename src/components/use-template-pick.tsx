'use client';

import { useState } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { letterTemplates } from '@/lib/letters';

/** Loads a template into the letter, asking first if it would overwrite the writer's own text. */
export function useTemplatePick(body: string, onPick: (body: string) => void) {
  const [pending, setPending] = useState<string | null>(null);

  function pick(name: string) {
    const next = letterTemplates.find((t) => t.name === name)!.body;
    if (body.trim() && !letterTemplates.some((t) => t.body === body)) setPending(next);
    else onPick(next);
  }

  const dialog = (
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
  );

  return { pick, dialog };
}
