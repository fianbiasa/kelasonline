import { Head, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { ConfirmButton } from '@/components/confirm-button';
import { CheckField, Field } from '@/components/field';
import { EmptyState, Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { months, rupiah } from '@/lib/format';
import { destroy, store, update } from '@/routes/admin/plans';

type Plan = {
    id: number;
    name: string;
    description: string | null;
    price: number;
    duration_months: number;
    is_active: boolean;
    subscriptions_count: number;
};

export default function AdminPlans({ plans }: { plans: Plan[] }) {
    return (
        <>
            <Head title="Paket langganan" />
            <Page
                title="Paket langganan"
                description="Perubahan harga hanya berlaku untuk pembelian berikutnya."
                className="max-w-4xl"
                actions={
                    <PlanDialog
                        trigger={
                            <Button>
                                <Plus /> Tambah paket
                            </Button>
                        }
                    />
                }
            >
                {plans.length === 0 ? (
                    <EmptyState title="Belum ada paket">
                        Paket langganan membuka semua kursus yang ditandai
                        &ldquo;Termasuk dalam langganan&rdquo;.
                    </EmptyState>
                ) : (
                    <ul className="divide-y rounded-lg border bg-card">
                        {plans.map((plan) => (
                            <li
                                key={plan.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                            >
                                <span>
                                    <span className="font-semibold">
                                        {plan.name}
                                    </span>
                                    {!plan.is_active && (
                                        <span className="ml-2 text-sm text-muted-foreground">
                                            Tidak dijual
                                        </span>
                                    )}
                                    <span className="block text-sm text-muted-foreground tabular-nums">
                                        {rupiah(plan.price)} untuk{' '}
                                        {months(plan.duration_months)},{' '}
                                        {plan.subscriptions_count} aktif
                                    </span>
                                </span>
                                <span className="flex gap-1">
                                    <PlanDialog
                                        plan={plan}
                                        trigger={
                                            <Button variant="outline" size="sm">
                                                Ubah
                                            </Button>
                                        }
                                    />
                                    <ConfirmButton
                                        trigger={
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8"
                                                aria-label={`Hapus ${plan.name}`}
                                            >
                                                <Trash2 />
                                            </Button>
                                        }
                                        title={`Hapus paket "${plan.name}"?`}
                                        description="Paket yang sudah pernah dipesan tidak bisa dihapus, hanya bisa dinonaktifkan."
                                        confirmLabel="Hapus paket"
                                        request={destroy(plan.id)}
                                    />
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </Page>
        </>
    );
}

function PlanDialog({
    plan,
    trigger,
}: {
    plan?: Plan;
    trigger: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        name: plan?.name ?? '',
        description: plan?.description ?? '',
        price: plan?.price.toString() ?? '',
        duration_months: plan?.duration_months.toString() ?? '1',
        is_active: plan?.is_active ?? true,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const route = plan ? update(plan.id) : store();
        form.submit(route.method, route.url, {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);

                if (!plan) {
                    form.reset();
                }
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>
                        {plan ? 'Ubah paket' : 'Paket baru'}
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <Field id="plan-name" label="Nama" error={form.errors.name}>
                        <Input
                            id="plan-name"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
                        />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            id="plan-price"
                            label="Harga (Rp)"
                            error={form.errors.price}
                        >
                            <Input
                                id="plan-price"
                                type="number"
                                min={1}
                                value={form.data.price}
                                onChange={(e) =>
                                    form.setData('price', e.target.value)
                                }
                                required
                            />
                        </Field>
                        <Field
                            id="plan-duration"
                            label="Masa aktif (bulan)"
                            error={form.errors.duration_months}
                        >
                            <Input
                                id="plan-duration"
                                type="number"
                                min={1}
                                max={36}
                                value={form.data.duration_months}
                                onChange={(e) =>
                                    form.setData(
                                        'duration_months',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </Field>
                    </div>
                    <Field
                        id="plan-description"
                        label="Keterangan"
                        error={form.errors.description}
                    >
                        <Textarea
                            id="plan-description"
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                            className="min-h-20"
                        />
                    </Field>
                    <CheckField
                        id="plan-active"
                        label="Dijual"
                        hint="Kalau dimatikan, langganan yang sedang berjalan tetap berlaku."
                        checked={form.data.is_active}
                        onChange={(value) => form.setData('is_active', value)}
                    />
                    <Button disabled={form.processing}>Simpan paket</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
