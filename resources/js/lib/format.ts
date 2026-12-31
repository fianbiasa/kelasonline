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

const shortDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    ...zone,
});
const time = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    ...zone,
});
const hour = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', ...zone });
const dayKey = new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    ...zone,
});
const compact = new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
});

/** Tanggal WIB sebagai `2027-01-31`, untuk membandingkan hari. */
export function toDayKey(value: string | Date): string {
    return dayKey.format(new Date(value));
}

export function formatShortDate(iso: string): string {
    return shortDate.format(new Date(iso));
}

export function formatTime(iso: string): string {
    return time.format(new Date(iso));
}

export function compactRupiah(amount: number): string {
    return `Rp${compact.format(amount)}`;
}

export function timeAgo(iso: string): string {
    const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);

    if (minutes < 1) {
        return 'baru saja';
    }

    if (minutes < 60) {
        return `${minutes} menit lalu`;
    }

    if (minutes < 24 * 60) {
        return `${Math.floor(minutes / 60)} jam lalu`;
    }

    return formatShortDate(iso);
}

export function greeting(): string {
    const now = Number(hour.format(new Date()));

    if (now >= 4 && now < 11) {
        return 'Selamat pagi';
    }

    if (now >= 11 && now < 15) {
        return 'Selamat siang';
    }

    return now >= 15 && now < 18 ? 'Selamat sore' : 'Selamat malam';
}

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
