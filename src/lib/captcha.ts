// Cloudflare Turnstile. The widget stays invisible unless Cloudflare wants a click.
// The token is checked in the database (supabase/migrations/*_captcha.sql).
const SITE_KEY = '0x4AAAAAAHDCaXfyHD44F5ay'

let script: Promise<void> | undefined

function load() {
  script ??= new Promise<void>((resolve, reject) => {
    const tag = document.createElement('script')
    tag.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    tag.onload = () => resolve()
    tag.onerror = () => {
      script = undefined
      tag.remove()
      reject(new Error('Could not load the bot check.'))
    }
    document.head.append(tag)
  })
  return script
}

export async function captchaToken(): Promise<string> {
  await load()
  const turnstile = (window as any).turnstile
  const box = document.body.appendChild(document.createElement('div'))
  box.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:60'
  let id: string | undefined
  try {
    return await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('The bot check timed out.')), 60000)
      const done = (settle: () => void) => { clearTimeout(timer); settle() }
      id = turnstile.render(box, {
        sitekey: SITE_KEY,
        appearance: 'interaction-only',
        callback: (token: string) => done(() => resolve(token)),
        'error-callback': () => done(() => reject(new Error('The bot check failed.'))),
      })
    })
  } finally {
    if (id) turnstile.remove(id)
    box.remove()
  }
}
