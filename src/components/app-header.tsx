'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Github, Menu, X } from 'lucide-react';
import { REPO_URL } from '@/lib/site';
import { useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';

export function AppHeader() {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navLinks = [
        { href: '/', label: 'Letterhead' },
        { href: '/blog', label: 'Blog' },
    ];

    return (
        <header className="bg-card border-b sticky top-0 z-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                <Link href="/" className="flex items-center gap-2">
                    <img src="/logo.png" alt="Texodus" width={105} height={34} />
                    <span className="text-xs sm:text-sm leading-tight font-headline font-bold text-foreground border-l pl-2">Letterhead Generator</span>
                </Link>
                
                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-4">
                    {navLinks.map((link) => (
                        <Button key={link.href} variant="ghost" asChild className={cn(pathname === link.href && 'bg-accent')}>
                            <Link href={link.href}>{link.label}</Link>
                        </Button>
                    ))}
                    <Button asChild>
                        <Link href="/contact">Contact Us</Link>
                    </Button>
                    <Button variant="ghost" size="icon" asChild>
                        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" aria-label="Source code on GitHub">
                            <Github />
                        </a>
                    </Button>
                </nav>

                {/* Mobile Nav */}
                <div className="md:hidden">
                    <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Menu />
                                <span className="sr-only">Open menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left">
                            <div className="flex flex-col h-full">
                                <div className="flex items-center justify-between border-b pb-4">
                                     <Link href="/" className="flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                                        <img src="/logo.png" alt="Texodus" width={105} height={34} />
                                    </Link>
                                </div>
                                <nav className="flex flex-col gap-4 mt-8">
                                    {navLinks.map((link) => (
                                        <Button key={link.href} variant="ghost" asChild className={cn("justify-start", pathname === link.href && 'bg-accent')} onClick={() => setIsMenuOpen(false)}>
                                            <Link href={link.href}>{link.label}</Link>
                                        </Button>
                                    ))}
                                    <Button asChild className="mt-4 w-full" onClick={() => setIsMenuOpen(false)}>
                                        <Link href="/contact">Contact Us</Link>
                                    </Button>
                                    <Button variant="outline" asChild className="w-full">
                                        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                                            <Github /> Source on GitHub
                                        </a>
                                    </Button>
                                </nav>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    )
}
