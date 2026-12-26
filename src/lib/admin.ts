import { supabase } from '@/lib/supabase'
import { getSiteSettings, POST_COLUMNS, type BlogPost, type SiteSettings } from '@/lib/content'

// Dashboard calls. They run in the browser as the signed-in user; the policies
// in supabase/migrations are what actually stop anyone else.

export interface LetterLog {
  id: number
  companyName: string
  employeeName: string
  employeeEmail: string
  ipAddress: string | null
  marketingOptIn: boolean
  createdAt: string
}

export interface ContactMessage {
  id: number
  name: string
  whatsapp: string
  message: string
  createdAt: string
}

export interface DashboardData {
  settings: SiteSettings
  posts: BlogPost[]
  letters: LetterLog[]
  messages: ContactMessage[]
}

export interface BlogPostInput {
  title: string
  slug: string
  excerpt: string
  content: string
  featuredImage?: string
  metaTitle?: string
  metaDescription?: string
  published: boolean
}

/** Email of the signed-in admin, or null for everyone else. */
export async function getAdminEmail(): Promise<string | null> {
  const { data } = await supabase().auth.getSession()
  if (!data.session) return null
  const { data: isAdmin, error } = await supabase().rpc('is_admin')
  if (error) throw new Error(error.message)
  return isAdmin ? data.session.user.email ?? 'admin' : null
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase().auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
  if (!(await getAdminEmail())) {
    await signOut()
    throw new Error('This account is not an administrator.')
  }
}

export async function signOut() {
  await supabase().auth.signOut({ scope: 'local' })
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const { data } = await supabase().auth.getUser()
  if (!data.user?.email) throw new Error('Please sign in again.')

  const { error: signInError } = await supabase().auth.signInWithPassword({
    email: data.user.email,
    password: currentPassword,
  })
  if (signInError) throw new Error('Current password is incorrect.')

  const { error } = await supabase().auth.updateUser({ password: newPassword })
  if (error) throw new Error(error.message)
}

export async function getDashboardData(): Promise<DashboardData> {
  const [settings, posts, letters, messages] = await Promise.all([
    getSiteSettings(),
    supabase().from('blog_posts').select(POST_COLUMNS).order('created_at', { ascending: false }),
    supabase()
      .from('generated_letters')
      .select(
        'id, companyName:company_name, employeeName:employee_name, employeeEmail:employee_email, ipAddress:ip_address, marketingOptIn:marketing_opt_in, createdAt:created_at'
      )
      .order('created_at', { ascending: false })
      .limit(100),
    supabase()
      .from('contact_messages')
      .select('id, name, whatsapp, message, createdAt:created_at')
      .order('created_at', { ascending: false })
      .limit(50),
  ])
  const error = posts.error ?? letters.error ?? messages.error
  if (error) throw new Error(error.message)

  return {
    settings,
    posts: posts.data as unknown as BlogPost[],
    letters: letters.data as unknown as LetterLog[],
    messages: messages.data as unknown as ContactMessage[],
  }
}

export async function saveSiteSettings(settings: Omit<SiteSettings, 'totalGenerated'>) {
  const { data, error } = await supabase()
    .from('site_settings')
    .update({
      meta_title: settings.metaTitle,
      meta_description: settings.metaDescription,
      robots_txt: settings.robotsTxt,
      google_verification: settings.googleVerification,
      show_counter: settings.showCounter,
    })
    .eq('id', 1)
    .select('id')
  // Row-level security hides rows instead of raising, so check one was changed.
  if (error || !data.length) throw new Error(error?.message ?? 'Not authorized.')
}

export async function saveBlogPost(input: BlogPostInput, id?: number) {
  const row = {
    title: input.title,
    slug: input.slug.trim().toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
    excerpt: input.excerpt,
    content: input.content,
    featured_image: input.featuredImage || null,
    meta_title: input.metaTitle || null,
    meta_description: input.metaDescription || null,
    published: input.published,
  }
  const posts = supabase().from('blog_posts')
  const { data, error } = await (id === undefined
    ? posts.insert(row).select('id')
    : posts.update(row).eq('id', id).select('id'))
  if (error?.code === '23505') throw new Error('Another post already uses this slug.')
  if (error || !data.length) throw new Error(error?.message ?? 'Not authorized.')
}

export async function deleteBlogPost(id: number) {
  const { data, error } = await supabase().from('blog_posts').delete().eq('id', id).select('id')
  if (error || !data.length) throw new Error(error?.message ?? 'Not authorized.')
}
