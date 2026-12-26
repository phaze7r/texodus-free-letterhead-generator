'use client';

import { useEffect, useState } from 'react';

// Shows itself only if the page's scripts never start (blocked or crashed), so a
// dead form explains itself. React removes it as soon as it is running.

// If this line never appears under the notice, the browser is not running any script at all.
const report = `setTimeout(function(){var n=document.getElementById('script-error');if(n)n.textContent='Details: scripts are allowed; page '+document.readyState+'; data parts '+((self.__next_f||[]).length)+'; app '+(self.webpackChunk_N_E?'loaded':'missing')+'; errors: '+((window.__errors||[]).slice(0,3).join(' | ')||'none')},7000)`;

export function ScriptCheck() {
  const [running, setRunning] = useState(false);
  useEffect(() => setRunning(true), []);
  if (running) return null;

  return (
    <div role="alert" className="script-check fixed inset-x-2 bottom-2 z-[70] rounded-lg bg-primary p-3 text-sm text-primary-foreground break-words">
      <p>This page&apos;s scripts didn&apos;t start, so the form won&apos;t work. Allow scripts for this site or try another browser.</p>
      <p id="script-error" className="mt-1 opacity-80" />
      <script dangerouslySetInnerHTML={{ __html: report }} />
    </div>
  );
}
