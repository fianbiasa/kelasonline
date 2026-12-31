const zone = { timeZone: 'Asia/Jakarta' } as const;

const number = new Intl.NumberFormat('id-ID');
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', ...zone });
const dateTime = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    ...zone,
});

export function rupiah(amount: number): string {
    return `Rp${number.format(amount)}`;
}

export function price(amount: number): string {
    return amount === 0 ? 'Gratis' : rupiah(amount);
}

export function formatDate(iso: string): string {
    return date.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
    return `${dateTime.format(new Date(iso))} WIB`;
}

export function months(count: number): string {
    return count === 12 ? '1 tahun' : `${count} bulan`;
}
