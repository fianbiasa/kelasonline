import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { EmptyState, Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { formatDate, months, rupiah } from '@/lib/format';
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

export default function Plans({ plans, coursesCount, activeUntil }: Props) {
    const [busyId, setBusyId] = useState<number | null>(null);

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
            <Page
                title="Langganan"
                description={`Buka ${coursesCount} kursus selama masa aktif. Tidak ada perpanjangan otomatis, jadi tidak ada tagihan yang tiba-tiba muncul.`}
                className="py-10"
            >
                {activeUntil && (
                    <p className="rounded-md bg-secondary px-4 py-3 text-sm">
                        Langgananmu aktif sampai{' '}
                        <strong>{formatDate(activeUntil)}</strong>. Kalau
                        memperpanjang sekarang, sisa harinya tetap terhitung.
                    </p>
                )}
                {plans.length === 0 ? (
                    <EmptyState title="Belum ada paket langganan" />
                ) : (
                    <ul className="divide-y overflow-hidden rounded-lg border bg-card">
                        {plans.map((plan) => (
                            <li
                                key={plan.id}
                                className="grid items-center gap-x-6 gap-y-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
                            >
                                <div>
                                    <h2 className="text-lg font-bold">
                                        {plan.name}
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        {plan.description}
                                    </p>
                                </div>
                                <div className="sm:text-right">
                                    <p className="text-2xl font-extrabold tabular-nums">
                                        {rupiah(plan.price)}
                                    </p>
                                    <p className="text-sm text-muted-foreground tabular-nums">
                                        {months(plan.duration_months)}
                                        {plan.duration_months > 1 &&
                                            `, sekitar ${rupiah(Math.round(plan.price / plan.duration_months))} per bulan`}
                                    </p>
                                </div>
                                <Button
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
            </Page>
        </>
    );
}
