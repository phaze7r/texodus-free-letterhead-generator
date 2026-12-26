import Link from 'next/link';
import { Github } from 'lucide-react';
import { REPO_URL } from '@/lib/site';

const EMAIL = 'hello@texodus.tech';

export function AppFooter() {
    return (
        <footer className="bg-card border-t mt-auto text-sm text-muted-foreground">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-8 sm:grid-cols-3">
                <div className="space-y-3">
                    <a href="https://texodus.tech" aria-label="Texodus website" className="inline-block">
                        <img src="/logo.png" alt="Texodus" width={105} height={34} />
                    </a>
                    <p>Free professional letterheads, made by <a href="https://texodus.tech" className="underline hover:text-foreground">Texodus</a>.</p>
                </div>
                <nav aria-label="Footer" className="flex flex-col gap-2">
                    <h2 className="font-semibold text-foreground">Links</h2>
                    <Link href="/" className="hover:text-foreground">Letterhead Generator</Link>
                    <Link href="/blog" className="hover:text-foreground">Blog</Link>
                    <Link href="/contact" className="hover:text-foreground">Contact Us</Link>
                    <a href="https://texodus.tech" className="hover:text-foreground">texodus.tech</a>
                    <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-foreground">
                        <Github className="h-4 w-4" /> Source on GitHub
                    </a>
                </nav>
                <div className="space-y-2">
                    <h2 className="font-semibold text-foreground">Get in touch</h2>
                    <p>Questions or information:</p>
                    <a href={`mailto:${EMAIL}`} className="underline hover:text-foreground">{EMAIL}</a>
                </div>
            </div>
            <div className="border-t py-4 px-4 text-center">
                <p>&copy; {new Date().getFullYear()} <a href="https://texodus.tech" className="hover:text-foreground">Texodus</a>. All rights reserved.</p>
            </div>
        </footer>
    )
}
