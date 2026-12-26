'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { BlogPostSummary } from '@/lib/content'

interface BlogListProps {
  posts: BlogPostSummary[]
}

export function BlogList({ posts }: BlogListProps) {
  const [visible, setVisible] = useState(20)
  const hasMore = visible < posts.length

  if (posts.length === 0) {
      return (
        <div className="text-center py-20">
            <img src="/photos/blog.jpg" alt="" width={1000} height={600} className="mx-auto mb-6 w-full max-w-md rounded-xl" />
            <p className="text-muted-foreground">No blog posts published yet. Stay tuned!</p>
        </div>
      )
  }

  return (
    <div className="space-y-12">
      <div className="grid gap-8 sm:grid-cols-2">
        {posts.slice(0, visible).map((post) => (
          <Card key={post.id} className="group hover:shadow-md transition-shadow flex flex-col">
            <CardHeader>
              <div className="text-xs text-muted-foreground mb-2">
                {new Date(post.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
              <CardTitle className="group-hover:text-primary transition-colors line-clamp-2">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed">
                {post.excerpt}
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="link" className="p-0 h-auto font-semibold" asChild>
                <Link href={`/blog/${post.slug}`}>
                  Read More <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-8">
          <Button 
            variant="outline" 
            size="lg" 
            onClick={() => setVisible(visible + 10)}
            className="min-w-[200px]"
          >
            Load More Articles
          </Button>
        </div>
      )}
    </div>
  )
}
