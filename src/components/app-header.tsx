'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Github, Menu } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { REPO_URL } from '@/lib/site';
import { Logo } from './logo';

const navLinks = [
    { href: '/', label: 'Letterhead' },
    { href: '/blog', label: 'Blog' },
    { href: '/contact', label: 'Contact Us' },
];

export function AppHeader() {
    const pathname = usePathname();
    // A native <details> menu: it opens even before (or without) the page's JavaScript.
    const menu = useRef<HTMLDetailsElement>(null);
    const close = () => menu.current?.removeAttribute('open');
    useEffect(close, [pathname]);

    return (
        <header className="bg-card border-b sticky top-0 z-30">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                <Link href="/" aria-label="Texodus Letterhead Generator, home">
                    <Logo />
                </Link>

                <nav className="hidden md:flex items-center gap-4">
                    {navLinks.map((link) => (
                        <Button key={link.href} variant="ghost" asChild className={cn(pathname === link.href && 'bg-accent')}>
                            <Link href={link.href}>{link.label}</Link>
                        </Button>
                    ))}
                    <Button variant="ghost" size="icon" asChild>
                        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" aria-label="Source code on GitHub">
                            <Github />
                        </a>
                    </Button>
                </nav>

                <details ref={menu} className="md:hidden">
                    <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-md [&::-webkit-details-marker]:hidden" aria-label="Menu">
                        <Menu />
                    </summary>
                    <nav className="absolute inset-x-0 top-full flex flex-col border-b bg-card px-4 py-2 shadow-lg">
                        {navLinks.map((link) => (
                            <Link key={link.href} href={link.href} onClick={close}
                                className={cn('rounded-md px-3 py-3 font-bold', pathname === link.href && 'bg-accent')}>
                                {link.label}
                            </Link>
                        ))}
                        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" onClick={close} className="flex items-center gap-2 px-3 py-3 font-bold">
                            <Github className="h-4 w-4" /> Source on GitHub
                        </a>
                    </nav>
                </details>
            </div>
        </header>
    )
}
