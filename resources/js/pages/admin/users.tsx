import { Head, router, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { EmptyState, Page, Pagination } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/format';
import { index, update } from '@/routes/admin/users';
import type { Paginated } from '@/types';

type Row = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    is_admin: boolean;
    enrollments_count: number;
    certificates_count: number;
    last_login_at: string | null;
};

export default function AdminUsers({
    users,
    filters,
}: {
    users: Paginated<Row>;
    filters: { q: string };
}) {
    const me = usePage().props.auth.user;

    const search = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const q = new FormData(event.currentTarget).get('q');
        router.get(
            index({ query: { q: typeof q === 'string' ? q.trim() : '' } }).url,
            {},
            { preserveState: true },
        );
    };

    return (
        <>
            <Head title="Siswa" />
            <Page
                title="Siswa"
                description="Akun muncul di sini setelah pertama kali masuk lewat AksesMaster."
            >
                <form onSubmit={search} className="flex gap-2">
                    <Input
                        name="q"
                        type="search"
                        defaultValue={filters.q}
                        placeholder="Cari nama, email, atau nomor"
                        aria-label="Cari siswa"
                    />
                    <Button variant="outline">Cari</Button>
                </form>
                {users.data.length === 0 ? (
                    <EmptyState title="Tidak ada akun yang cocok" />
                ) : (
                    <ul className="divide-y rounded-lg border bg-card">
                        {users.data.map((user) => (
                            <li
                                key={user.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                            >
                                <span className="min-w-0">
                                    <span className="font-semibold">
                                        {user.name}
                                    </span>
                                    {user.is_admin && (
                                        <span className="ml-2 text-sm font-semibold text-primary">
                                            Admin
                                        </span>
                                    )}
                                    <span className="block text-sm break-words text-muted-foreground">
                                        {user.email}
                                        {user.phone && `, +${user.phone}`}
                                    </span>
                                    <span className="block text-sm text-muted-foreground tabular-nums">
                                        {user.enrollments_count} kursus,{' '}
                                        {user.certificates_count} sertifikat
                                        {user.last_login_at &&
                                            `, terakhir masuk ${formatDate(user.last_login_at)}`}
                                    </span>
                                </span>
                                {user.id !== me?.id && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            router.patch(
                                                update(user.id).url,
                                                { is_admin: !user.is_admin },
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        {user.is_admin
                                            ? 'Cabut akses admin'
                                            : 'Jadikan admin'}
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
                <Pagination page={users} />
            </Page>
        </>
    );
}
