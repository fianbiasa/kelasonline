import { Head, Link } from '@inertiajs/react';
import {
    EmptyState,
    OrderStatusText,
    Page,
    Pagination,
} from '@/components/page';
import { formatDate, rupiah } from '@/lib/format';
import { show } from '@/routes/orders';
import type { Order, Paginated } from '@/types';

export default function OrdersIndex({ orders }: { orders: Paginated<Order> }) {
    return (
        <>
            <Head title="Pesanan" />
            <Page title="Pesanan">
                {orders.data.length === 0 ? (
                    <EmptyState title="Belum ada pesanan">
                        Kursus dan langganan yang kamu beli akan tercatat di
                        sini.
                    </EmptyState>
                ) : (
                    <ul className="divide-y rounded-lg border bg-card">
                        {orders.data.map((order) => (
                            <li key={order.code}>
                                <Link
                                    href={show(order.code)}
                                    className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3.5 hover:bg-accent"
                                >
                                    <span className="min-w-0">
                                        <span className="block font-semibold">
                                            {order.item_name}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            {order.code},{' '}
                                            {formatDate(order.created_at)}
                                        </span>
                                    </span>
                                    <span className="sm:text-right">
                                        <span className="block font-semibold tabular-nums">
                                            {rupiah(order.total)}
                                        </span>
                                        <OrderStatusText
                                            status={order.status}
                                        />
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                <Pagination page={orders} />
            </Page>
        </>
    );
}
