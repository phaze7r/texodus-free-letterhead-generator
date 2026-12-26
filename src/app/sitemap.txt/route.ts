import sitemap from '@/app/sitemap'

export const dynamic = 'force-static'

export async function GET() {
  const entries = await sitemap()
  return new Response(entries.map((entry) => entry.url).join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain' },
  })
}
