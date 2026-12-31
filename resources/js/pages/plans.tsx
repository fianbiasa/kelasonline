import { Head, router } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/page';
import { PublicBand } from '@/components/public';
import { Button } from '@/components/ui/button';
import { formatDate, months, rupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { plan as buy } from '@/routes/checkout';

type Plan = {
    id: number;
    name: string;
    description: string | null;
    price: number;
    duration_months: number;
};

type Props = {
    plans: Plan[];
    coursesCount: number;
    activeUntil: string | null;
};

const perMonth = (plan: Plan) => Math.round(plan.price / plan.duration_months);

export default function Plans({ plans, coursesCount, activeUntil }: Props) {
    const [busyId, setBusyId] = useState<number | null>(null);
    const lowest = Math.min(...plans.map(perMonth));
    const best =
        plans.length > 1 ? plans.find((p) => perMonth(p) === lowest) : null;

    const choose = (plan: Plan) =>
        router.post(
            buy(plan.id).url,
            {},
            {
                onStart: () => setBusyId(plan.id),
                onFinish: () => setBusyId(null),
            },
        );

    return (
        <>
            <Head title="Langganan" />
            <PublicBand
                title="Satu langganan untuk banyak kursus"
                description={`Buka ${coursesCount} kursus selama masa aktif. Tidak ada perpanjangan otomatis, jadi tidak ada tagihan yang tiba-tiba muncul.`}
            >
                {activeUntil && (
                    <p className="mt-6 inline-block rounded-2xl bg-secondary px-5 py-3 text-sm">
                        Langgananmu aktif sampai{' '}
                        <strong>{formatDate(activeUntil)}</strong>. Kalau
                        memperpanjang sekarang, sisa harinya tetap terhitung.
                    </p>
                )}
            </PublicBand>
            <div className="mx-auto w-full max-w-6xl px-4 py-14">
                {plans.length === 0 ? (
                    <EmptyState title="Belum ada paket langganan" />
                ) : (
                    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {plans.map((plan) => (
                            <li
                                key={plan.id}
                                className={cn(
                                    'relative flex flex-col rounded-3xl border-2 bg-card p-7',
                                    plan === best &&
                                        'border-primary shadow-xl shadow-[#fbc21d]/20',
                                )}
                            >
                                {plan === best && (
                                    <span className="absolute -top-3.5 left-7 rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground">
                                        Paling hemat per bulan
                                    </span>
                                )}
                                <h2 className="text-xl font-semibold">
                                    {plan.name}
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {plan.description}
                                </p>
                                <p className="mt-6 text-4xl font-bold tracking-tight">
                                    {rupiah(plan.price)}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    untuk {months(plan.duration_months)}
                                    {plan.duration_months > 1 &&
                                        `, sekitar ${rupiah(perMonth(plan))} per bulan`}
                                </p>
                                <ul className="mt-6 mb-7 grid gap-2.5 text-sm">
                                    {[
                                        `Buka ${coursesCount} kursus sekaligus`,
                                        'Kuis dan kelas live ikut terbuka',
                                        'Sertifikat untuk setiap kursus yang tamat',
                                    ].map((text) => (
                                        <li key={text} className="flex gap-2.5">
                                            <Check
                                                className="mt-0.5 size-4 shrink-0 text-[#d99a00]"
                                                strokeWidth={3}
                                            />
                                            {text}
                                        </li>
                                    ))}
                                </ul>
                                <Button
                                    className="mt-auto h-11"
                                    variant={
                                        plan === best || !best
                                            ? 'default'
                                            : 'outline'
                                    }
                                    disabled={busyId !== null}
                                    onClick={() => choose(plan)}
                                >
                                    {busyId === plan.id
                                        ? 'Menyiapkan…'
                                        : activeUntil
                                          ? 'Perpanjang'
                                          : 'Pilih paket'}
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
