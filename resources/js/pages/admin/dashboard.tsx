import { Head } from '@inertiajs/react';
import { CircleCheck, CircleDashed } from 'lucide-react';
import { EmptyState, Page, Panel } from '@/components/page';
import { formatDateTime, rupiah } from '@/lib/format';

type Props = {
    stats: {
        revenue: number;
        orders: number;
        users: number;
        enrollments: number;
        subscribers: number;
        certificates: number;
    };
    recentOrders: {
        code: string;
        user: string;
        item_name: string;
        total: number;
        paid_at: string;
    }[];
    integrations: { name: string; ready: boolean; keys: string }[];
};

export default function AdminDashboard({
    stats,
    recentOrders,
    integrations,
}: Props) {
    const missing = integrations.filter((item) => !item.ready).length;

    return (
        <>
            <Head title="Ringkasan" />
            <Page title="Ringkasan">
                <Panel>
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 p-5 md:grid-cols-3">
                        <Stat label="Pendapatan 30 hari">
                            {rupiah(stats.revenue)}
                        </Stat>
                        <Stat label="Pesanan lunas 30 hari">
                            {stats.orders}
                        </Stat>
                        <Stat label="Pelanggan aktif">{stats.subscribers}</Stat>
                        <Stat label="Akun">{stats.users}</Stat>
                        <Stat label="Kursus diikuti">{stats.enrollments}</Stat>
                        <Stat label="Sertifikat terbit">
                            {stats.certificates}
                        </Stat>
                    </dl>
                </Panel>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <Panel title="Pembayaran terakhir">
                        {recentOrders.length === 0 ? (
                            <div className="p-4">
                                <EmptyState title="Belum ada pembayaran" />
                            </div>
                        ) : (
                            <ul className="divide-y">
                                {recentOrders.map((order) => (
                                    <li
                                        key={order.code}
                                        className="flex justify-between gap-4 px-4 py-3 text-sm"
                                    >
                                        <span className="min-w-0">
                                            <span className="block font-semibold">
                                                {order.item_name}
                                            </span>
                                            <span className="text-muted-foreground">
                                                {order.user},{' '}
                                                {formatDateTime(order.paid_at)}
                                            </span>
                                        </span>
                                        <span className="shrink-0 font-semibold tabular-nums">
                                            {rupiah(order.total)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>

                    <Panel title="Integrasi">
                        <p className="border-b px-4 py-3 text-sm text-muted-foreground">
                            {missing === 0
                                ? 'Semua kunci sudah terisi.'
                                : `${missing} belum lengkap. Isi kuncinya di file .env.`}
                        </p>
                        <ul className="divide-y">
                            {integrations.map((item) => (
                                <li
                                    key={item.name}
                                    className="flex gap-3 px-4 py-3 text-sm"
                                >
                                    {item.ready ? (
                                        <CircleCheck
                                            className="mt-0.5 size-4 shrink-0 text-success"
                                            aria-label="Terisi"
                                        />
                                    ) : (
                                        <CircleDashed
                                            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                            aria-label="Belum diisi"
                                        />
                                    )}
                                    <span className="min-w-0">
                                        <span className="font-semibold">
                                            {item.name}
                                        </span>
                                        {!item.ready && (
                                            <span className="block font-mono text-xs break-words text-muted-foreground">
                                                {item.keys}
                                            </span>
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                </div>
            </Page>
        </>
    );
}

function Stat({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{children}</dd>
        </div>
    );
}
