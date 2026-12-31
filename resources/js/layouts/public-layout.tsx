import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { dashboard, home, login } from '@/routes';
import { index as courses } from '@/routes/courses';
import { index as plans } from '@/routes/plans';

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { auth, name } = usePage().props;

    return (
        <div className="flex min-h-svh flex-col">
            <header className="border-b bg-card">
                <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-1 px-4 sm:gap-2">
                    <Link href={home()} className="mr-auto rounded-md">
                        <AppLogo />
                    </Link>
                    <nav aria-label="Utama" className="flex">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={courses()} prefetch>
                                Kursus
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="hidden sm:inline-flex"
                            asChild
                        >
                            <Link href={plans()} prefetch>
                                Langganan
                            </Link>
                        </Button>
                    </nav>
                    <Button size="sm" asChild>
                        {auth.user ? (
                            <Link href={dashboard()}>Kursusku</Link>
                        ) : (
                            <a href={login().url}>Masuk</a>
                        )}
                    </Button>
                </div>
            </header>
            <main className="flex-1">{children}</main>
            <footer className="border-t">
                <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-x-8 gap-y-3 px-4 py-6 text-sm text-muted-foreground">
                    <p>
                        © {new Date().getFullYear()} {name}
                    </p>
                    <nav aria-label="Kaki halaman" className="flex gap-5">
                        <Link
                            href={courses()}
                            className="hover:text-foreground"
                        >
                            Kursus
                        </Link>
                        <Link href={plans()} className="hover:text-foreground">
                            Langganan
                        </Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
