'use client';

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { letterTemplates, templateGroups } from '@/lib/letters';

export function TemplatePicker({ body, onPick }: { body: string; onPick: (name: string) => void }) {
  return (
    <Select value={letterTemplates.find((t) => t.body === body)?.name ?? ''} onValueChange={onPick}>
      <SelectTrigger aria-label="Letter template">
        <SelectValue placeholder="Choose a template" />
      </SelectTrigger>
      <SelectContent>
        {templateGroups.map((group) => (
          <SelectGroup key={group}>
            <SelectLabel>{group}</SelectLabel>
            {letterTemplates.filter((t) => t.group === group).map((t) => (
              <SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
