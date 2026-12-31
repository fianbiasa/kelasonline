import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatShortDate, formatTime, toDayKey } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ScheduleItem } from '@/types';

const weekdays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const monthName = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
});

const pad = (value: number) => value.toString().padStart(2, '0');

/** Kalender bulanan. Tanggal yang ada kelas live-nya bisa dipilih. */
export function Schedule({
    sessions,
    empty,
}: {
    sessions: ScheduleItem[];
    empty: string;
}) {
    const [now] = useState(() => new Date());
    const today = toDayKey(now);
    const [year, monthIndex] = today.split('-').map(Number);
    const [offset, setOffset] = useState(0);
    const [selected, setSelected] = useState<string | null>(null);

    const first = new Date(Date.UTC(year, monthIndex - 1 + offset, 1));
    const daysInMonth = new Date(
        Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
    ).getUTCDate();
    const busy = new Set(sessions.map((item) => toDayKey(item.starts_at)));

    const listed = selected
        ? sessions.filter((item) => toDayKey(item.starts_at) === selected)
        : sessions.filter((item) => new Date(item.ends_at) > now).slice(0, 4);

    const move = (step: number) => {
        setOffset(offset + step);
        setSelected(null);
    };

    return (
        <section className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Kalender</h2>
            <div className="mt-2 flex items-center justify-between">
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Bulan sebelumnya"
                    disabled={offset <= 0}
                    onClick={() => move(-1)}
                >
                    <ChevronLeft />
                </Button>
                <span className="text-sm font-semibold" aria-live="polite">
                    {monthName.format(first)}
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Bulan berikutnya"
                    onClick={() => move(1)}
                >
                    <ChevronRight />
                </Button>
            </div>
            <div className="mt-1 grid grid-cols-7 text-center text-sm tabular-nums">
                {weekdays.map((day) => (
                    <span
                        key={day}
                        className="py-1.5 text-xs font-medium text-muted-foreground"
                    >
                        {day}
                    </span>
                ))}
                {Array.from({ length: daysInMonth }, (_, index) => {
                    const day = index + 1;
                    const key = `${first.getUTCFullYear()}-${pad(first.getUTCMonth() + 1)}-${pad(day)}`;
                    const className = cn(
                        'relative mx-auto flex size-9 items-center justify-center rounded-full',
                        key === today &&
                            'bg-primary font-bold text-primary-foreground',
                        key === selected &&
                            key !== today &&
                            'bg-secondary font-bold text-secondary-foreground',
                    );
                    const style =
                        index === 0
                            ? { gridColumnStart: first.getUTCDay() + 1 }
                            : undefined;

                    return (
                        <span key={key} style={style}>
                            {busy.has(key) ? (
                                <button
                                    type="button"
                                    aria-pressed={key === selected}
                                    aria-label={`${day}, ada kelas live`}
                                    onClick={() =>
                                        setSelected(
                                            key === selected ? null : key,
                                        )
                                    }
                                    className={cn(
                                        className,
                                        'hover:ring-2 hover:ring-ring',
                                    )}
                                >
                                    {day}
                                    <span
                                        className={cn(
                                            'absolute bottom-1 size-1 rounded-full',
                                            key === today
                                                ? 'bg-primary-foreground'
                                                : 'bg-tone-green',
                                        )}
                                    />
                                </button>
                            ) : (
                                <span className={className}>{day}</span>
                            )}
                        </span>
                    );
                })}
            </div>

            <div className="mt-4 border-t pt-4">
                <h3 className="flex items-baseline justify-between gap-2 font-semibold">
                    {selected
                        ? `Kelas live ${formatShortDate(`${selected}T12:00:00+07:00`)}`
                        : 'Kelas live berikutnya'}
                    {selected && (
                        <button
                            type="button"
                            className="text-xs font-semibold text-link hover:underline"
                            onClick={() => setSelected(null)}
                        >
                            Lihat semua
                        </button>
                    )}
                </h3>
                {listed.length === 0 ? (
                    <p className="py-5 text-center text-sm text-balance text-muted-foreground">
                        {empty}
                    </p>
                ) : (
                    <ul className="mt-3 grid grid-cols-1 gap-2">
                        {listed.map((item) => (
                            <li key={item.id}>
                                <ScheduleRow item={item} now={now} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

function ScheduleRow({ item, now }: { item: ScheduleItem; now: Date }) {
    const running =
        new Date(item.starts_at) <= now && now < new Date(item.ends_at);

    return (
        <Link
            href={item.url}
            className={cn(
                'grid grid-cols-[4.25rem_minmax(0,1fr)] overflow-hidden rounded-lg border text-sm hover:border-primary/50',
                running && 'border-primary/50 bg-accent',
            )}
        >
            <span className="grid content-center bg-secondary/70 px-2 py-2.5 text-center text-xs tabular-nums">
                <span className="font-semibold">
                    {formatShortDate(item.starts_at)}
                </span>
                <span className="text-muted-foreground">
                    {formatTime(item.starts_at)}
                </span>
            </span>
            <span className="grid min-w-0 grid-cols-1 content-center gap-0.5 px-3 py-2.5">
                <span className="flex items-center gap-2 font-semibold">
                    <span className="line-clamp-2 leading-snug">
                        {item.title}
                    </span>
                    {running && (
                        <span className="shrink-0 rounded bg-primary px-1.5 py-0.5 text-[0.6875rem] text-primary-foreground">
                            Sekarang
                        </span>
                    )}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                    {item.course}
                </span>
            </span>
        </Link>
    );
}
