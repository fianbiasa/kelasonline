import type { PointerEvent } from 'react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export type Point = { label: string; value: number };

type Tone = 'blue' | 'green' | 'violet' | 'amber';

const toneText: Record<Tone, string> = {
    blue: 'text-tone-blue',
    green: 'text-tone-green',
    violet: 'text-tone-violet',
    amber: 'text-tone-amber',
};

function Tooltip({ label, value }: { label: string; value: string }) {
    return (
        <span className="pointer-events-none block rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md">
            <strong className="tabular-nums">{value}</strong>{' '}
            <span className="text-muted-foreground">{label}</span>
        </span>
    );
}

/** Tabel yang sama untuk pembaca layar. */
function DataTable({
    caption,
    points,
    format,
}: {
    caption: string;
    points: Point[];
    format: (value: number) => string;
}) {
    return (
        <table className="sr-only">
            <caption>{caption}</caption>
            <tbody>
                {points.map((point, index) => (
                    <tr key={index}>
                        <th scope="row">{point.label}</th>
                        <td>{format(point.value)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/** Garis kecil di kartu angka. Tidak digambar kalau datanya belum berubah sama sekali. */
export function Sparkline({
    label,
    points,
    tone,
    format = String,
    className,
}: {
    label: string;
    points: Point[];
    tone: Tone;
    format?: (value: number) => string;
    className?: string;
}) {
    const [active, setActive] = useState<number | null>(null);
    const values = points.map((point) => point.value);
    const min = Math.min(...values);
    const max = Math.max(...values);

    if (points.length < 2 || min === max) {
        return null;
    }

    const x = (index: number) => (index / (points.length - 1)) * 100;
    const y = (value: number) => 90 - ((value - min) / (max - min)) * 80;
    const line = points
        .map((point, i) => `${i ? 'L' : 'M'}${x(i)} ${y(point.value)}`)
        .join('');
    const shown = active ?? points.length - 1;

    const track = (event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const ratio = (event.clientX - box.left) / box.width;
        setActive(
            Math.min(
                points.length - 1,
                Math.max(0, Math.round(ratio * (points.length - 1))),
            ),
        );
    };

    return (
        <div className={className}>
            <div
                aria-hidden="true"
                className={cn('relative mx-1 h-9', toneText[tone])}
                onPointerMove={track}
                onPointerLeave={() => setActive(null)}
            >
                <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="size-full overflow-visible"
                >
                    <path
                        d={`${line}L100 100L0 100Z`}
                        fill="currentColor"
                        opacity=".1"
                    />
                    <path
                        d={line}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                <span
                    className="absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-card"
                    style={{
                        left: `${x(shown)}%`,
                        top: `${y(points[shown].value)}%`,
                    }}
                />
                {active !== null && (
                    <span
                        className="absolute bottom-full z-10 mb-1"
                        style={{
                            left: `${x(active)}%`,
                            transform: `translateX(-${x(active)}%)`,
                        }}
                    >
                        <Tooltip
                            label={points[active].label}
                            value={format(points[active].value)}
                        />
                    </span>
                )}
            </div>
            <DataTable caption={label} points={points} format={format} />
        </div>
    );
}

/** Batas atas sumbu yang bulat, dibagi empat sama rata. */
function niceMax(value: number): number {
    if (value <= 4) {
        return 4;
    }

    const step = value / 4;
    const power = 10 ** Math.floor(Math.log10(step));
    const nice = [1, 2, 2.5, 5, 10].find(
        (n) => n * power >= step && Number.isInteger(n * power),
    );

    return (nice ?? 10) * power * 4;
}

export function ColumnChart({
    label,
    points,
    format = String,
    axisFormat = format,
}: {
    label: string;
    points: Point[];
    format?: (value: number) => string;
    axisFormat?: (value: number) => string;
}) {
    const [active, setActive] = useState<number | null>(null);
    const max = niceMax(Math.max(...points.map((point) => point.value)));
    const ticks = [4, 3, 2, 1, 0].map((n) => (max / 4) * n);

    return (
        <div>
            <div aria-hidden="true" className="flex gap-2 text-xs">
                <div className="flex h-40 flex-col justify-between text-right text-muted-foreground tabular-nums">
                    {ticks.map((tick) => (
                        <span key={tick} className="-my-2 leading-4">
                            {axisFormat(tick)}
                        </span>
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="relative h-40">
                        <div className="absolute inset-0 flex flex-col justify-between">
                            {ticks.map((tick) => (
                                <span key={tick} className="h-px bg-border" />
                            ))}
                        </div>
                        <div
                            className="absolute inset-0 flex"
                            onPointerLeave={() => setActive(null)}
                        >
                            {points.map((point, index) => (
                                <div
                                    key={index}
                                    className="relative flex flex-1 items-end justify-center px-[3px]"
                                    onPointerEnter={() => setActive(index)}
                                >
                                    <span
                                        className={cn(
                                            'w-full max-w-6 rounded-t bg-tone-blue transition-opacity',
                                            active !== null &&
                                                active !== index &&
                                                'opacity-45',
                                        )}
                                        style={{
                                            height: `${(point.value / max) * 100}%`,
                                        }}
                                    />
                                    {active === index && (
                                        <span
                                            className={cn(
                                                'absolute z-10 mb-1',
                                                index === 0 && 'left-0',
                                                index === points.length - 1 &&
                                                    'right-0',
                                            )}
                                            style={{
                                                bottom: `${Math.min(82, (point.value / max) * 100)}%`,
                                            }}
                                        >
                                            <Tooltip
                                                label={point.label}
                                                value={format(point.value)}
                                            />
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="mt-2 flex text-center text-muted-foreground">
                        {points.map((point, index) => (
                            <span
                                key={index}
                                className="flex min-w-0 flex-1 justify-center whitespace-nowrap"
                            >
                                {/* Kalau batangnya banyak, label diselang satu supaya tidak bertabrakan. */}
                                {(points.length <= 6 ||
                                    (points.length - 1 - index) % 2 === 0) &&
                                    point.label}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            <DataTable caption={label} points={points} format={format} />
        </div>
    );
}

/** Satu bagian dari keseluruhan, angkanya ditulis di tengah. */
export function Ring({
    value,
    max,
    caption,
}: {
    value: number;
    max: number;
    caption: string;
}) {
    const percent = max === 0 ? 0 : Math.round((value / max) * 100);
    const length = 2 * Math.PI * 42;

    return (
        <div
            role="img"
            aria-label={`${percent}% ${caption}`}
            className="relative size-32 shrink-0"
        >
            <svg viewBox="0 0 100 100" className="size-full -rotate-90">
                <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    strokeWidth="10"
                    className="stroke-secondary"
                />
                {percent > 0 && (
                    <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${(length * percent) / 100} ${length}`}
                        className="stroke-tone-blue"
                    />
                )}
            </svg>
            <span className="absolute inset-0 grid place-content-center text-center">
                <span className="text-2xl leading-none font-bold">
                    {percent}%
                </span>
                <span className="mt-1 text-xs text-muted-foreground">
                    {caption}
                </span>
            </span>
        </div>
    );
}
