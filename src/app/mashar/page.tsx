'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getAdminEmail, getDashboardData, signOut, type DashboardData } from '@/lib/admin'
import { SeoSettingsForm } from '@/components/seo-settings-form'
import { ChangePasswordForm } from '@/components/change-password-form'
import { BlogPostForm } from '@/components/blog-post-form'
import { BlogListAdmin } from '@/components/blog-list-admin'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { LetterLogs } from '@/components/letter-logs'
import { ContactMessagesList } from '@/components/contact-messages-list'

export default function AdminDashboard() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const adminEmail = await getAdminEmail()
      if (!adminEmail) {
        router.replace('/mashar/login')
        return
      }
      setEmail(adminEmail)
      setData(await getDashboardData())
      setError('')
    } catch (error: any) {
      setError(error.message)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  async function handleSignOut() {
    await signOut()
    router.replace('/mashar/login')
  }

  if (!data) {
    return (
      <p className="p-8 text-center text-muted-foreground">
        {error ? `Could not load the dashboard: ${error}` : 'Loading...'}
      </p>
    )
  }

  const { settings, posts, letters, messages } = data

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex items-center justify-between">
          <div>
             <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
             <p className="text-muted-foreground">Welcome back, {email}.</p>
          </div>
          <Button variant="outline" onClick={handleSignOut}>Sign Out</Button>
        </header>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Letters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{settings.totalGenerated}</div>
              <p className="text-xs text-muted-foreground">Generated to date</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Blog Posts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{posts.filter((post) => post.published).length}</div>
              <p className="text-xs text-muted-foreground">Published articles</p>
            </CardContent>
          </Card>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Generation Logs</CardTitle>
                <CardDescription>Monitor recent letterhead generations and track potential spam.</CardDescription>
            </CardHeader>
            <CardContent>
                <LetterLogs logs={letters} />
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Contact Messages</CardTitle>
                <CardDescription>Direct inquiries from the contact form.</CardDescription>
            </CardHeader>
            <CardContent>
                <ContactMessagesList messages={messages} />
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Blog Management</CardTitle>
                    <CardDescription>Create and manage your SEO optimized articles.</CardDescription>
                </div>
                <BlogPostForm onSaved={load} />
            </CardHeader>
            <CardContent>
                <BlogListAdmin posts={posts} onChange={load} />
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>SEO Settings</CardTitle>
                <CardDescription>Manage your website&apos;s global SEO metadata.</CardDescription>
            </CardHeader>
            <CardContent>
                <SeoSettingsForm initialData={settings} />
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>Change your administrator password.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChangePasswordForm />
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
