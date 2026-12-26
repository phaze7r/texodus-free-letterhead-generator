// Runs after `next build`: turns the redirects table (filled in when a blog
// post's slug changes) into Cloudflare's out/_redirects file.
import { writeFile } from 'node:fs/promises'
import nextEnv from '@next/env'
import { createClient } from '@supabase/supabase-js'

nextEnv.loadEnvConfig(process.cwd())

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
)

const { data, error } = await supabase.from('redirects').select('source, destination')
if (error) throw new Error(`Could not load redirects: ${error.message}`)

await writeFile(
  'out/_redirects',
  data.map(({ source, destination }) => `${source} ${destination} 301\n`).join('')
)
console.log(`Wrote ${data.length} redirect(s) to out/_redirects`)
