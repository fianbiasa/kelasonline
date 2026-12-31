import { Head, usePoll } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { formatDateTime, rupiah } from '@/lib/format';
import type { Order } from '@/types';

type Props = {
    order: Order & {
        qr: string | null;
        checkout_url: string | null;
        retry_url: string;
        learn_url: string;
    };
};

export default function OrderShow({ order }: Props) {
    const pending = order.status === 'pending';
    const { start, stop } = usePoll(
        5000,
        { only: ['order'] },
        { autoStart: false },
    );

    useEffect(() => {
        if (pending) {
            start();
        }

        return stop;
        // start dan stop berganti tiap render; yang menentukan hanya status pesanan.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pending]);

    return (
        <>
            <Head title={`Pesanan ${order.code}`} />
            <Page
                title={order.item_name}
                description={`Pesanan ${order.code}`}
                className="max-w-3xl"
            >
                {pending && <Payment order={order} />}
                {order.status === 'paid' && (
                    <div
                        role="status"
                        className="grid justify-items-start gap-4 rounded-lg border bg-card p-6"
                    >
                        <CircleCheck className="size-10 text-success" />
                        <div>
                            <p className="text-xl font-bold">
                                Pembayaran diterima
                            </p>
                            <p className="mt-1 text-muted-foreground">
                                {rupiah(order.total)}
                                {order.paid_at &&
                                    `, ${formatDateTime(order.paid_at)}`}
                                . Aksesnya sudah terbuka.
                            </p>
                        </div>
                        <Button size="lg" asChild>
                            <a href={order.learn_url}>Mulai belajar</a>
                        </Button>
                    </div>
                )}
                {order.status === 'expired' && (
                    <div className="grid justify-items-start gap-4 rounded-lg border bg-card p-6">
                        <div>
                            <p className="text-xl font-bold">
                                Waktu pembayaran habis
                            </p>
                            <p className="mt-1 max-w-[60ch] text-muted-foreground">
                                Jangan membayar QRIS yang lama. Kalau kamu sudah
                                membayar tepat waktu, statusnya akan berubah
                                sendiri dalam beberapa menit.
                            </p>
                        </div>
                        <Button asChild>
                            <a href={order.retry_url}>Pesan lagi</a>
                        </Button>
                    </div>
                )}
            </Page>
        </>
    );
}

function Payment({ order }: Props) {
    const extra = order.total - order.amount;

    return (
        <div className="grid gap-6 rounded-lg border bg-card p-5 sm:grid-cols-[17rem_minmax(0,1fr)] sm:p-6">
            {order.qr && (
                <img
                    src={order.qr}
                    alt="Kode QRIS untuk pembayaran ini"
                    className="aspect-square w-full max-w-72 justify-self-center rounded-md bg-white p-2"
                />
            )}
            <div className="grid content-start gap-5">
                <div>
                    <p className="text-sm text-muted-foreground">
                        Bayar tepat sebesar
                    </p>
                    <p className="text-4xl font-extrabold tracking-tight tabular-nums">
                        {rupiah(order.total)}
                    </p>
                    {extra > 0 && (
                        <p className="mt-1 text-sm text-muted-foreground">
                            Harga {rupiah(order.amount)} ditambah kode unik{' '}
                            {rupiah(extra)}, supaya pembayaranmu dikenali
                            otomatis.
                        </p>
                    )}
                </div>
                <ol className="list-decimal space-y-1.5 pl-5 text-sm">
                    <li>Buka aplikasi m-banking atau e-wallet.</li>
                    <li>Pindai QRIS ini, lalu periksa nominalnya.</li>
                    <li>
                        Selesaikan pembayaran. Halaman ini berubah sendiri
                        setelah uangnya masuk.
                    </li>
                </ol>
                {order.expires_at && <Countdown until={order.expires_at} />}
                {order.checkout_url && (
                    <a
                        href={order.checkout_url}
                        className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                    >
                        Bayar dari HP yang sama? Unduh gambar QRIS
                    </a>
                )}
            </div>
        </div>
    );
}

function Countdown({ until }: { until: string }) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);

        return () => clearInterval(timer);
    }, []);

    const left = Math.max(
        0,
        Math.floor((new Date(until).getTime() - now) / 1000),
    );

    if (left === 0) {
        return (
            <p className="text-sm font-semibold">
                Waktunya habis. Kami sedang memastikan status akhirnya.
            </p>
        );
    }

    const minutes = Math.floor(left / 60);
    const seconds = String(left % 60).padStart(2, '0');

    return (
        <p className="text-sm">
            Berlaku{' '}
            <strong className="tabular-nums">
                {minutes}:{seconds}
            </strong>{' '}
            lagi
        </p>
    );
}
