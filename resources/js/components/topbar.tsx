import { router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef } from 'react';
import { NavUser } from '@/components/nav-user';
import { NotificationsMenu } from '@/components/notifications-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as adminUsers } from '@/routes/admin/users';
import { index as courses } from '@/routes/courses';

export function Topbar() {
    const isAdminArea = usePage().url.startsWith(adminDashboard().url);

    return (
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-card px-3 md:gap-4 md:px-6">
            <SidebarTrigger className="size-10 [&_svg]:size-5!" />
            <SearchForm
                key={isAdminArea ? 'admin' : 'siswa'}
                isAdminArea={isAdminArea}
            />
            <div className="ml-auto flex items-center gap-1 md:gap-3">
                <NotificationsMenu />
                <NavUser />
            </div>
        </header>
    );
}

function SearchForm({ isAdminArea }: { isAdminArea: boolean }) {
    const input = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const focus = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;

            if (
                event.key === '/' &&
                !target.closest('input, textarea, select, [contenteditable]')
            ) {
                event.preventDefault();
                input.current?.focus();
            }
        };
        document.addEventListener('keydown', focus);

        return () => document.removeEventListener('keydown', focus);
    }, []);

    const search = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const q = new FormData(event.currentTarget).get('q');

        if (typeof q === 'string' && q.trim()) {
            const target = isAdminArea ? adminUsers : courses;
            router.get(target({ query: { q: q.trim() } }).url);
        }
    };

    return (
        <form
            role="search"
            onSubmit={search}
            className="relative max-w-md min-w-0 flex-1"
        >
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
                ref={input}
                type="search"
                name="q"
                aria-label={isAdminArea ? 'Cari siswa' : 'Cari kursus'}
                placeholder={
                    isAdminArea
                        ? 'Cari siswa: nama, email, atau nomor'
                        : 'Cari kursus atau topik'
                }
                className="h-10 w-full rounded-lg border bg-background pr-3 pl-10 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 md:pr-11"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border bg-card px-1.5 font-sans text-xs text-muted-foreground md:block">
                /
            </kbd>
        </form>
    );
}
