import { Head, router } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { ConfirmButton } from '@/components/confirm-button';
import {
    EmptyState,
    OrderStatusText,
    Page,
    Pagination,
} from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { formatDateTime, rupiah } from '@/lib/format';
import { orderStatusLabels } from '@/lib/labels';
import { index, paid } from '@/routes/admin/orders';
import type { OrderStatus, Paginated } from '@/types';

type Row = {
    code: string;
    item_name: string;
    total: number;
    status: OrderStatus;
    paid_manually: boolean;
    user: { name: string; email: string };
    created_at: string;
};

type Filters = { q: string; status: string };

export default function AdminOrders({
    orders,
    filters,
}: {
    orders: Paginated<Row>;
    filters: Filters;
}) {
    const apply = (changes: Partial<Filters>) => {
        const query = Object.fromEntries(
            Object.entries({ ...filters, ...changes }).filter(([, v]) => v),
        );
        router.get(index({ query }).url, {}, { preserveState: true });
    };

    const search = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const q = new FormData(event.currentTarget).get('q');
        apply({ q: typeof q === 'string' ? q.trim() : '' });
    };

    return (
        <>
            <Head title="Semua pesanan" />
            <Page title="Semua pesanan">
                <div className="flex flex-wrap gap-3">
                    <form onSubmit={search} className="flex flex-1 gap-2">
                        <Input
                            name="q"
                            type="search"
                            defaultValue={filters.q}
                            placeholder="Cari nomor pesanan, nama, atau email"
                            aria-label="Cari pesanan"
                            className="min-w-52"
                        />
                        <Button variant="outline">Cari</Button>
                    </form>
                    <NativeSelect
                        aria-label="Status"
                        className="w-auto"
                        value={filters.status}
                        onChange={(e) => apply({ status: e.target.value })}
                    >
                        <option value="">Semua status</option>
                        {Object.entries(orderStatusLabels).map(
                            ([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ),
                        )}
                    </NativeSelect>
                </div>
                {orders.data.length === 0 ? (
                    <EmptyState title="Tidak ada pesanan" />
                ) : (
                    <div className="overflow-x-auto rounded-lg border bg-card">
                        <table className="w-full min-w-3xl text-left text-sm">
                            <thead className="border-b text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-2.5 font-medium">
                                        Pesanan
                                    </th>
                                    <th className="px-4 py-2.5 font-medium">
                                        Pembeli
                                    </th>
                                    <th className="px-4 py-2.5 text-right font-medium">
                                        Total
                                    </th>
                                    <th className="px-4 py-2.5 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-2.5">
                                        <span className="sr-only">
                                            Tindakan
                                        </span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {orders.data.map((order) => (
                                    <tr key={order.code} className="align-top">
                                        <td className="px-4 py-3">
                                            <span className="block font-semibold">
                                                {order.item_name}
                                            </span>
                                            <span className="text-muted-foreground">
                                                {order.code},{' '}
                                                {formatDateTime(
                                                    order.created_at,
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="block">
                                                {order.user.name}
                                            </span>
                                            <span className="text-muted-foreground">
                                                {order.user.email}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                            {rupiah(order.total)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <OrderStatusText
                                                status={order.status}
                                            />
                                            {order.paid_manually && (
                                                <span className="block text-muted-foreground">
                                                    Ditandai manual
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {order.status !== 'paid' && (
                                                <ConfirmButton
                                                    destructive={false}
                                                    trigger={
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            Tandai lunas
                                                        </Button>
                                                    }
                                                    title={`Tandai ${order.code} lunas?`}
                                                    description={`Pastikan ${rupiah(order.total)} dari ${order.user.name} benar-benar sudah masuk. Aksesnya langsung terbuka dan pembeli menerima pemberitahuan.`}
                                                    confirmLabel="Ya, sudah lunas"
                                                    request={paid(order.code)}
                                                />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination page={orders} />
            </Page>
        </>
    );
}
