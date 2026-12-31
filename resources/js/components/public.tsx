import type { ReactNode } from 'react';
import { PaperPlane, Sparks } from '@/components/illustrations';
import { cn } from '@/lib/utils';

/** Kepala halaman publik selain beranda. */
export function PublicBand({
    title,
    description,
    children,
}: {
    title: string;
    description?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <section className="relative overflow-hidden border-b bg-muted">
            <Sparks className="absolute top-8 left-[max(1rem,calc(50%-40rem))] hidden w-10 text-primary xl:block" />
            <PaperPlane className="absolute top-6 right-[max(1rem,calc(50%-37rem))] hidden w-24 text-primary lg:block" />
            <div className="relative mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
                <h1 className="max-w-3xl text-3xl leading-tight font-bold tracking-tight text-balance md:text-[2.75rem]">
                    {title}
                </h1>
                {description && (
                    <div className="mt-3 max-w-[60ch] text-muted-foreground md:text-lg">
                        {description}
                    </div>
                )}
                {children}
            </div>
        </section>
    );
}

/** Kotak kuning muda berisi ikon. */
export function IconTile({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-link [&_svg]:size-6',
                className,
            )}
        >
            {children}
        </span>
    );
}
