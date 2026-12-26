import { letterTemplates, templateGroups } from '@/lib/letters';

const questions = [
  ['Is the letterhead generator really free?', 'Yes. You can make and download letters without paying or creating an account.'],
  ['What size is the PDF?', 'A4, ready to print or attach to an email. A letter longer than one page is scaled down to fit on it.'],
  ['Can I add my own logo and signature?', 'Yes. Upload your logo, then draw your signature, generate one from your name or upload an image of it.'],
  ['What do you keep about my letter?', 'Cloudflare Turnstile checks that you are not a bot. When you download, we record the company name, your name, email and website, and your IP address, to count use and stop abuse. We email you offers only if you tick the box for them. The text of your letter is not sent to us.'],
];

export function HomeCopy() {
  return (
    <section className="mt-16 md:mt-24 space-y-14" aria-labelledby="about-heading">
      {/* The same questions in the form answer engines read. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: questions.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
      }) }} />
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
      <div className="space-y-4 max-w-prose leading-relaxed">
        <h2 id="about-heading" className="text-2xl font-bold tracking-tight">Make a company letterhead online</h2>
        <p>A letterhead puts your business name, address and logo at the top of every letter, so the reader knows at once who it is from. You do not need design software or a print shop to make one.</p>
        <p>Type your company details, choose a Classic, Modern or Minimal layout, pick an accent colour and sign. The preview shows the page as you work, and the download is a clean PDF.</p>
      </div>
        <img src="/photos/signing.jpg" alt="Signing a letter at a desk" width={1000} height={750} loading="lazy" className="w-full rounded-xl" />
      </div>

      <div className="space-y-5">
        <h2 className="text-2xl font-bold tracking-tight">{letterTemplates.length} letter templates for everyday business</h2>
        <p className="max-w-prose leading-relaxed">Each template fills in the recipient, their role, your company and today&apos;s date. Anything still in [brackets] is yours to complete.</p>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
          {templateGroups.map((group) => (
            <div key={group}>
              <dt className="font-bold">{group}</dt>
              <dd className="mt-1 text-muted-foreground">{letterTemplates.filter((t) => t.group === group).map((t) => t.name).join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="max-w-prose space-y-2">
        <h2 className="text-2xl font-bold tracking-tight pb-3">Common questions</h2>
        {questions.map(([question, answer]) => (
          <details key={question} className="rounded-lg border px-4">
            <summary className="cursor-pointer py-3 font-bold">{question}</summary>
            <p className="pb-4 leading-relaxed">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
