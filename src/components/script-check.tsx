'use client';

import { useEffect, useState } from 'react';

// Shows itself only if the page's scripts never start (blocked or crashed), so a
// dead form explains itself. React removes it as soon as it is running.
const catchErrors = `addEventListener('error',function(e){var n=document.getElementById('script-error');if(n)n.textContent=' Error: '+(e.message||(e.target&&e.target.src)||'unknown')},true)`;

export function ScriptCheck() {
  const [running, setRunning] = useState(false);
  useEffect(() => setRunning(true), []);
  if (running) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: catchErrors }} />
      <p role="alert" className="script-check fixed inset-x-2 bottom-2 z-[70] rounded-lg bg-primary p-3 text-sm text-primary-foreground">
        This page&apos;s scripts didn&apos;t start, so the form won&apos;t work. Allow scripts for this site or try another browser.
        <span id="script-error" />
      </p>
    </>
  );
}
