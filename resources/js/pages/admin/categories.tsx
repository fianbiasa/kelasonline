import { Head, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { ConfirmButton } from '@/components/confirm-button';
import InputError from '@/components/input-error';
import { EmptyState, Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { destroy, store, update } from '@/routes/admin/categories';

type Category = { id: number; name: string; courses_count: number };

export default function AdminCategories({
    categories,
}: {
    categories: Category[];
}) {
    const form = useForm({ name: '', slug: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(store().url, { onSuccess: () => form.reset() });
    };

    return (
        <>
            <Head title="Kategori" />
            <Page title="Kategori" className="max-w-3xl">
                <form onSubmit={submit} className="grid gap-1.5">
                    <div className="flex gap-2">
                        <Input
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            placeholder="Nama kategori baru"
                            aria-label="Nama kategori baru"
                            required
                        />
                        <Button disabled={form.processing}>
                            Tambah kategori
                        </Button>
                    </div>
                    <InputError
                        message={form.errors.name ?? form.errors.slug}
                    />
                </form>
                {categories.length === 0 ? (
                    <EmptyState title="Belum ada kategori">
                        Kategori membantu calon siswa menyaring katalog.
                    </EmptyState>
                ) : (
                    <ul className="divide-y rounded-lg border bg-card">
                        {categories.map((category) => (
                            <CategoryRow
                                key={category.id}
                                category={category}
                            />
                        ))}
                    </ul>
                )}
            </Page>
        </>
    );
}

function CategoryRow({ category }: { category: Category }) {
    const form = useForm({ name: category.name, slug: '' });
    const changed = form.data.name !== category.name;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(update(category.id).url, { preserveScroll: true });
    };

    return (
        <li className="px-3 py-2.5">
            <form onSubmit={submit} className="flex items-center gap-2">
                <Input
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    aria-label={`Nama kategori ${category.name}`}
                    required
                />
                {changed && (
                    <Button size="sm" className="h-9">
                        Simpan
                    </Button>
                )}
                <span className="w-20 shrink-0 text-right text-sm text-muted-foreground tabular-nums">
                    {category.courses_count} kursus
                </span>
                <ConfirmButton
                    trigger={
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Hapus ${category.name}`}
                        >
                            <Trash2 />
                        </Button>
                    }
                    title={`Hapus kategori "${category.name}"?`}
                    description="Kursusnya tidak ikut terhapus, hanya menjadi tanpa kategori."
                    confirmLabel="Hapus kategori"
                    request={destroy(category.id)}
                />
            </form>
            <InputError message={form.errors.name ?? form.errors.slug} />
        </li>
    );
}
