import { SITE_URL } from '@/lib/site'
import { getSiteSettings } from '@/lib/content'

export const dynamic = 'force-static'

export async function GET() {
  const settings = await getSiteSettings()
  const robotsTxtWithSitemap = `${settings.robotsTxt}\n\nSitemap: ${SITE_URL}/sitemap.xml\nSitemap: ${SITE_URL}/sitemap.txt`
  
  return new Response(robotsTxtWithSitemap, {
    headers: {
      'Content-Type': 'text/plain',
    },
  })
}
