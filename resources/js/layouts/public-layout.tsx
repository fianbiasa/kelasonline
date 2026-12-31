import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, home, login } from '@/routes';
import { index as courses } from '@/routes/courses';
import { index as plans } from '@/routes/plans';

const links = [
    { title: 'Beranda', href: home().url },
    { title: 'Kursus', href: courses().url },
    { title: 'Langganan', href: plans().url },
    { title: 'Tentang', href: `${home().url}#tentang` },
];

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { props, url } = usePage();
    const path = url.split(/[?#]/)[0];

    return (
        <div className="publik flex min-h-svh flex-col bg-background text-foreground">
            {/* Kunci ini menutup menu HP setiap kali pindah halaman. */}
            <Header key={url} path={path} signedIn={props.auth.user !== null} />
            <main className="flex-1">{children}</main>
            <footer className="bg-navy text-white">
                <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-x-10 gap-y-6 px-4 py-9 md:flex-row">
                    <AppLogo />
                    <nav
                        aria-label="Kaki halaman"
                        className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm"
                    >
                        {links.map((link) => (
                            <Link
                                key={link.title}
                                href={link.href}
                                className="text-white/85 hover:text-white"
                            >
                                {link.title}
                            </Link>
                        ))}
                    </nav>
                    <p className="text-sm text-white/75">
                        © {new Date().getFullYear()} {props.name}
                    </p>
                </div>
            </footer>
        </div>
    );
}

function Header({ path, signedIn }: { path: string; signedIn: boolean }) {
    const [open, setOpen] = useState(false);

    const actions = signedIn ? (
        <Button size="lg" asChild>
            <Link href={dashboard()}>
                Ruang belajar <ArrowRight />
            </Link>
        </Button>
    ) : (
        <>
            <Button size="lg" variant="outline" asChild>
                <a href={login().url}>Masuk</a>
            </Button>
            <Button size="lg" asChild>
                <Link href={courses()}>
                    Mulai belajar <ArrowRight />
                </Link>
            </Button>
        </>
    );

    return (
        <header className="sticky top-0 z-30 border-b bg-background">
            <div className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between gap-4 px-4">
                <Link href={home()} className="min-w-0 rounded-md">
                    <AppLogo />
                </Link>
                <nav
                    aria-label="Utama"
                    className="hidden h-full items-center gap-9 text-[0.9375rem] md:flex"
                >
                    {links.map((link) => {
                        const current =
                            link.href === path ||
                            (link.href === courses().url &&
                                path.startsWith(link.href));

                        return (
                            <Link
                                key={link.title}
                                href={link.href}
                                aria-current={current ? 'page' : undefined}
                                className={cn(
                                    'relative py-2 text-muted-foreground hover:text-foreground',
                                    current &&
                                        'font-semibold text-foreground after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:rounded-full after:bg-primary',
                                )}
                            >
                                {link.title}
                            </Link>
                        );
                    })}
                </nav>
                <div className="hidden items-center gap-3 md:flex">
                    {actions}
                </div>
                <button
                    type="button"
                    className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-accent md:hidden"
                    aria-label={open ? 'Tutup menu' : 'Buka menu'}
                    aria-expanded={open}
                    aria-controls="menu-hp"
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X /> : <Menu />}
                </button>
            </div>
            {open && (
                <div
                    id="menu-hp"
                    className="border-t bg-background px-4 pt-2 pb-5 md:hidden"
                >
                    <nav aria-label="Utama" className="grid">
                        {links.map((link) => (
                            <Link
                                key={link.title}
                                href={link.href}
                                onClick={() => setOpen(false)}
                                className="border-b py-3.5 font-medium"
                            >
                                {link.title}
                            </Link>
                        ))}
                    </nav>
                    <div className="mt-5 grid gap-3">{actions}</div>
                </div>
            )}
        </header>
    );
}
