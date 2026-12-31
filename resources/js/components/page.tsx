import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { orderStatusLabels } from '@/lib/labels';
import { cn } from '@/lib/utils';
import type { OrderStatus, Paginated } from '@/types';

export function Page({
    title,
    description,
    actions,
    children,
    className,
}: {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6',
                className,
            )}
        >
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold tracking-tight text-balance">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
                {actions && (
                    <div className="flex flex-wrap gap-2">{actions}</div>
                )}
            </header>
            {children}
        </div>
    );
}

export function Panel({
    title,
    actions,
    children,
    className,
}: {
    title?: string;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn(
                'overflow-hidden rounded-xl border bg-card',
                className,
            )}
        >
            {title && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                    <h2 className="font-semibold">{title}</h2>
                    {actions}
                </div>
            )}
            {children}
        </section>
    );
}

export function EmptyState({
    title,
    children,
    action,
}: {
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed bg-card p-6">
            <div>
                <p className="font-semibold">{title}</p>
                {children && (
                    <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
                        {children}
                    </p>
                )}
            </div>
            {action}
        </div>
    );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
    const percent = max === 0 ? 0 : Math.round((value / max) * 100);

    return (
        <div
            role="progressbar"
            aria-label="Progres belajar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-secondary"
        >
            <div
                className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
                style={{ width: `${percent}%` }}
            />
        </div>
    );
}

const statusStyles: Record<OrderStatus, string> = {
    pending: 'text-foreground',
    paid: 'text-success',
    expired: 'text-muted-foreground',
};

export function OrderStatusText({ status }: { status: OrderStatus }) {
    return (
        <span className={cn('text-sm font-semibold', statusStyles[status])}>
            {orderStatusLabels[status]}
        </span>
    );
}

export function Pagination<T>({ page }: { page: Paginated<T> }) {
    if (page.last_page <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Halaman"
            className="flex items-center justify-between gap-4 text-sm"
        >
            <PageLink href={page.prev_page_url}>Sebelumnya</PageLink>
            <span className="text-muted-foreground tabular-nums">
                Halaman {page.current_page} dari {page.last_page}
            </span>
            <PageLink href={page.next_page_url}>Berikutnya</PageLink>
        </nav>
    );
}

function PageLink({
    href,
    children,
}: {
    href: string | null;
    children: ReactNode;
}) {
    return href ? (
        <Button variant="outline" size="sm" asChild>
            <Link href={href} preserveScroll>
                {children}
            </Link>
        </Button>
    ) : (
        <Button variant="outline" size="sm" disabled>
            {children}
        </Button>
    );
}
