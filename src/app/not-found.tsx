import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="container mx-auto py-24 px-4 text-center space-y-6">
      <h1 className="text-4xl font-bold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">This page does not exist or has moved.</p>
      <Button asChild>
        <Link href="/">Create a letterhead</Link>
      </Button>
    </div>
  )
}
