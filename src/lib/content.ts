import { supabase } from '@/lib/supabase'

// Public content. Pages read it at build time, so a failed read throws and
// stops the build instead of publishing an empty site.

export interface SiteSettings {
  metaTitle: string
  metaDescription: string
  robotsTxt: string
  googleVerification: string
  showCounter: boolean
  totalGenerated: number
}

export interface BlogPostSummary {
  id: number
  title: string
  slug: string
  excerpt: string
  createdAt: string
  updatedAt: string
}

export interface BlogPost extends BlogPostSummary {
  content: string
  featuredImage: string | null
  metaTitle: string | null
  metaDescription: string | null
  published: boolean
}

const SUMMARY_COLUMNS = 'id, title, slug, excerpt, createdAt:created_at, updatedAt:updated_at'
export const POST_COLUMNS = `${SUMMARY_COLUMNS}, content, featuredImage:featured_image, metaTitle:meta_title, metaDescription:meta_description, published`

export async function getSiteSettings(): Promise<SiteSettings> {
  const { data, error } = await supabase()
    .from('site_settings')
    .select(
      'metaTitle:meta_title, metaDescription:meta_description, robotsTxt:robots_txt, googleVerification:google_verification, showCounter:show_counter, totalGenerated:total_generated'
    )
    .single()
  if (error) throw new Error(`Could not load site settings: ${error.message}`)
  return data as unknown as SiteSettings
}

export async function getPublishedPosts(): Promise<BlogPostSummary[]> {
  const { data, error } = await supabase()
    .from('blog_posts')
    .select(SUMMARY_COLUMNS)
    .eq('published', true)
    .order('created_at', { ascending: false })
  if (error) throw new Error(`Could not load blog posts: ${error.message}`)
  return data as unknown as BlogPostSummary[]
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  const { data, error } = await supabase()
    .from('blog_posts')
    .select(POST_COLUMNS)
    .eq('published', true)
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw new Error(`Could not load blog post "${slug}": ${error.message}`)
  return data as unknown as BlogPost | null
}
