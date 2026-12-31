import { Link, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ArrowRight,
    BookOpen,
    CalendarClock,
    CreditCard,
    PlugZap,
    ReceiptText,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { Point } from '@/components/charts';
import { Sparkline } from '@/components/charts';
import {
    NotificationRow,
    openNotification,
} from '@/components/notifications-menu';
import { Button } from '@/components/ui/button';
import { greeting } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { NavItem, Reminder, SitePhoto } from '@/types';

/** Kerangka dashboard: isi utama di kiri, kalender dan pengingat di kanan. */
export function DashboardGrid({
    title,
    children,
    aside,
}: {
    title: string;
    children: ReactNode;
    aside: ReactNode;
}) {
    return (
        <div className="mx-auto grid w-full max-w-[90rem] items-start gap-5 p-4 md:p-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
            <div className="@container grid min-w-0 grid-cols-1 gap-5">
                <h1 className="text-xl font-bold tracking-tight">{title}</h1>
                {children}
            </div>
            <aside className="grid min-w-0 items-start gap-5 md:grid-cols-2 xl:grid-cols-1">
                {aside}
            </aside>
        </div>
    );
}

export function GreetingBanner({
    photo,
    lead,
    children,
    action,
}: {
    photo: SitePhoto;
    lead: string;
    children: ReactNode;
    action: { label: string; href: NavItem['href'] };
}) {
    const name = usePage().props.auth.user?.name.split(' ')[0];

    return (
        <section className="relative grid min-h-56 overflow-hidden rounded-xl border bg-linear-to-br from-[#e3edff] to-[#f5f8ff] sm:grid-cols-[42%_minmax(0,1fr)] dark:from-[#1a2a52] dark:to-[#131c33]">
            <div className="relative hidden sm:block">
                {photo.transparent ? (
                    <img
                        src={photo.url}
                        alt=""
                        className="absolute inset-0 size-full object-contain object-left-bottom pt-3"
                    />
                ) : (
                    <img
                        src={photo.url}
                        alt=""
                        className="absolute inset-0 size-full mask-r-from-60% mask-r-to-98% object-cover"
                    />
                )}
            </div>
            <div className="relative flex flex-col items-start justify-center gap-1 p-6 sm:pl-3">
                <h2 className="text-2xl leading-tight font-bold tracking-tight text-balance lg:text-[1.75rem]">
                    {greeting()}, {name}! <span aria-hidden="true">👋</span>
                </h2>
                <p className="text-sm">{lead}</p>
                <p className="mt-3 text-sm">{children}</p>
                <Button className="mt-4 sm:self-end" asChild>
                    <Link href={action.href}>
                        {action.label} <ArrowRight />
                    </Link>
                </Button>
            </div>
        </section>
    );
}

type Tone = 'blue' | 'green' | 'violet' | 'amber';

const toneCard: Record<Tone, string> = {
    blue: 'from-tone-blue/12 border-tone-blue/25',
    green: 'from-tone-green/12 border-tone-green/25',
    violet: 'from-tone-violet/12 border-tone-violet/25',
    amber: 'from-tone-amber/14 border-tone-amber/30',
};

const toneIcon: Record<Tone, string> = {
    blue: 'bg-tone-blue/14 text-tone-blue',
    green: 'bg-tone-green/14 text-tone-green',
    violet: 'bg-tone-violet/14 text-tone-violet',
    amber: 'bg-tone-amber/16 text-tone-amber',
};

export function SideCard({
    tone,
    icon: Icon,
    title,
    children,
    action,
}: {
    tone: Tone;
    icon: LucideIcon;
    title: string;
    children: ReactNode;
    action: { label: string; href: NavItem['href'] };
}) {
    return (
        <section
            className={cn(
                'flex gap-3 rounded-xl border bg-card bg-linear-to-br to-transparent p-4',
                toneCard[tone],
            )}
        >
            <span
                className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg',
                    toneIcon[tone],
                )}
            >
                <Icon className="size-5" />
            </span>
            <div className="min-w-0 text-sm">
                <h2 className="font-semibold">{title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {children}
                </p>
                <Button variant="outline" size="sm" className="mt-2.5" asChild>
                    <Link href={action.href}>
                        {action.label} <ArrowRight />
                    </Link>
                </Button>
            </div>
        </section>
    );
}

export function StatCard({
    tone,
    icon: Icon,
    label,
    value,
    note,
    trendLabel,
    trend,
    format,
}: {
    tone: Tone;
    icon: LucideIcon;
    label: string;
    value: string;
    note: string;
    trendLabel: string;
    trend: Point[];
    format?: (value: number) => string;
}) {
    return (
        <section
            className={cn(
                'flex flex-col rounded-xl border bg-card bg-linear-to-br to-transparent p-4',
                toneCard[tone],
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{label}</h3>
                <span
                    className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-full',
                        toneIcon[tone],
                    )}
                >
                    <Icon className="size-[1.125rem]" />
                </span>
            </div>
            <p className="mt-1 text-2xl leading-none font-bold tracking-tight">
                {value}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">{note}</p>
            <Sparkline
                className="mt-auto pt-3"
                label={trendLabel}
                points={trend}
                tone={tone}
                format={format}
            />
        </section>
    );
}

/** Empat kartu angka, sebaris kalau tempatnya cukup. */
export function StatRow({ children }: { children: ReactNode }) {
    return (
        <div className="grid grid-cols-2 gap-3 @md:gap-4 @3xl:grid-cols-4">
            {children}
        </div>
    );
}

export function WidgetGrid({ children }: { children: ReactNode }) {
    return (
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @3xl:grid-cols-3">
            {children}
        </div>
    );
}

export function QuickLinks({
    items,
}: {
    items: (NavItem & { icon: LucideIcon; tone: Tone })[];
}) {
    return (
        <section className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Tautan cepat</h2>
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
                {items.map((item) => (
                    <li key={item.title}>
                        <Link
                            href={item.href}
                            className="flex h-full flex-col items-center gap-2 rounded-lg border px-2 py-3.5 text-center text-xs font-semibold transition-colors outline-none hover:border-primary/50 hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                            <item.icon
                                className={cn(
                                    'size-5',
                                    toneIcon[item.tone].split(' ')[1],
                                )}
                            />
                            {item.title}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function Widget({
    title,
    link,
    children,
    className,
}: {
    title: string;
    link?: { label: string; href: NavItem['href'] };
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn('min-w-0 rounded-xl border bg-card p-4', className)}
        >
            <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="font-semibold">{title}</h2>
                {link && (
                    <Link
                        href={link.href}
                        className="shrink-0 text-xs font-semibold text-link hover:underline"
                    >
                        {link.label}
                    </Link>
                )}
            </div>
            {children}
        </section>
    );
}

export function WidgetEmpty({ children }: { children: ReactNode }) {
    return (
        <p className="py-6 text-center text-sm text-balance text-muted-foreground">
            {children}
        </p>
    );
}

export function RecentNotifications() {
    const items = usePage().props.notifications?.items.slice(0, 4) ?? [];

    return (
        <Widget title="Notifikasi">
            {items.length === 0 ? (
                <WidgetEmpty>
                    Kabar pembayaran, kelas live, dan sertifikat muncul di sini.
                </WidgetEmpty>
            ) : (
                <ul className="-mx-2 grid grid-cols-1 gap-1">
                    {items.map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => openNotification(item)}
                                className="w-full rounded-lg px-2 py-2 hover:bg-accent"
                            >
                                <NotificationRow item={item} />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </Widget>
    );
}

const reminderLooks: Record<Reminder['type'], [LucideIcon, Tone]> = {
    live: [CalendarClock, 'violet'],
    payment: [ReceiptText, 'amber'],
    subscription: [CreditCard, 'amber'],
    course: [BookOpen, 'green'],
    settings: [PlugZap, 'blue'],
};

export function Reminders({
    items,
    empty,
}: {
    items: Reminder[];
    empty: string;
}) {
    return (
        <Widget title="Pengingat">
            {items.length === 0 ? (
                <WidgetEmpty>{empty}</WidgetEmpty>
            ) : (
                <ul className="-mx-2 grid grid-cols-1 gap-1">
                    {items.map((item) => {
                        const [Icon, tone] = reminderLooks[item.type];

                        return (
                            <li key={item.type}>
                                <Link
                                    href={item.url}
                                    className="flex items-center gap-3 rounded-lg p-2 text-sm hover:bg-accent"
                                >
                                    <span
                                        className={cn(
                                            'flex size-9 shrink-0 items-center justify-center rounded-full',
                                            toneIcon[tone],
                                        )}
                                    >
                                        <Icon className="size-4" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-semibold">
                                            {item.title}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {item.body}
                                        </span>
                                    </span>
                                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Widget>
    );
}
