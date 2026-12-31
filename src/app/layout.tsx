import { SITE_URL } from '@/lib/site';
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { AppHeader } from '@/components/app-header';
import { AppFooter } from '@/components/app-footer';
import { getSiteSettings } from '@/lib/content';
import { recordErrors } from '@/lib/record-errors';
import { CookieConsent } from '@/components/cookie-consent';
import { ScriptCheck } from '@/components/script-check';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  return {
    title: settings.metaTitle,
    description: settings.metaDescription,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: './', // resolves to each page's own path
    },
    openGraph: {
      title: settings.metaTitle,
      description: settings.metaDescription,
      url: SITE_URL,
      siteName: 'Texodus Letterhead Generator',
      locale: 'en_US',
      type: 'website',
      images: [{ url: '/photos/share.jpg', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      images: ['/photos/share.jpg'],
      title: settings.metaTitle,
      description: settings.metaDescription,
    },
    verification: {
      google: settings.googleVerification || "DLAxNrEy7wBocc93W78ZZWzhq9n7dve6leRSDjIbufM",
    }
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: recordErrors }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Caveat:wght@400;700&display=swap" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Texodus Letterhead Generator",
              "url": SITE_URL,
              "description": "Generate professional letterheads with ease. Fully customizable and download as PDF for free.",
              "applicationCategory": "BusinessApplication",
              "operatingSystem": "All",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "author": {
                "@type": "Organization",
                "name": "Texodus",
                "url": "https://www.texodus.tech"
              }
            })
          }}
        />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-grow">
            {children}
        </main>
        <AppFooter />
        <Toaster />
        <CookieConsent />
        <ScriptCheck />
      </body>
    </html>
  );
}
