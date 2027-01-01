import { Head, router, useForm } from '@inertiajs/react';
import { CircleCheck, CircleDashed, ImageUp, Plus, Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRef, useState } from 'react';
import { ConfirmButton } from '@/components/confirm-button';
import { Field } from '@/components/field';
import InputError from '@/components/input-error';
import { Page, Panel } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { prepareImage } from '@/lib/image';
import {
    photo as uploadPhoto,
    testimonials as saveTestimonials,
} from '@/routes/admin/settings';
import { reset } from '@/routes/admin/settings/photo';
import type { SitePhoto, Testimonial } from '@/types';

type PhotoSlot = SitePhoto & {
    slot: 'hero' | 'tentang' | 'sapaan';
    label: string;
    hint: string;
};

type Props = {
    photos: PhotoSlot[];
    testimonials: Testimonial[];
    integrations: { name: string; ready: boolean; keys: string }[];
};

export default function AdminSettings({
    photos,
    testimonials,
    integrations,
}: Props) {
    return (
        <>
            <Head title="Pengaturan" />
            <Page
                title="Pengaturan"
                description="Foto dan testimoni di sini langsung tampil di situs setelah disimpan."
            >
                <section>
                    <h2 className="mb-3 text-lg font-bold">Foto</h2>
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {photos.map((photo) => (
                            <PhotoCard key={photo.slot} photo={photo} />
                        ))}
                    </div>
                </section>
                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
                    <TestimonialForm testimonials={testimonials} />
                    <Integrations items={integrations} />
                </div>
            </Page>
        </>
    );
}

function PhotoCard({ photo }: { photo: PhotoSlot }) {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string>();

    const upload = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) {
            return;
        }

        setBusy(true);
        setError(undefined);

        try {
            const image = await prepareImage(file);
            router.post(
                uploadPhoto(photo.slot).url,
                {
                    photo: image.file,
                    transparent: image.transparent ? '1' : '0',
                },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onError: (errors) => setError(Object.values(errors)[0]),
                    onFinish: () => setBusy(false),
                },
            );
        } catch {
            setError('Foto ini tidak bisa dibaca. Pakai JPG, PNG, atau WebP.');
            setBusy(false);
        }
    };

    return (
        <article className="flex flex-col overflow-hidden rounded-xl border bg-card">
            <div className="flex aspect-[4/3] items-end justify-center overflow-hidden border-b bg-linear-to-br from-secondary to-muted">
                <img
                    src={photo.url}
                    alt={`${photo.label} saat ini`}
                    className={
                        photo.transparent
                            ? 'max-h-full object-contain pt-4'
                            : 'size-full object-cover'
                    }
                />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4 text-sm">
                <h3 className="font-semibold">{photo.label}</h3>
                <p className="text-muted-foreground">{photo.hint}</p>
                <InputError message={error} />
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <input
                        ref={input}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        tabIndex={-1}
                        aria-label={`Pilih ${photo.label.toLowerCase()}`}
                        onChange={(event) => void upload(event)}
                    />
                    <Button
                        size="sm"
                        disabled={busy}
                        onClick={() => input.current?.click()}
                    >
                        <ImageUp /> {busy ? 'Mengunggah…' : 'Ganti foto'}
                    </Button>
                    {photo.custom && (
                        <ConfirmButton
                            trigger={
                                <Button size="sm" variant="outline">
                                    Pakai bawaan
                                </Button>
                            }
                            title="Kembali ke foto bawaan?"
                            description="Foto yang kamu unggah akan dihapus dari server."
                            confirmLabel="Pakai bawaan"
                            request={reset(photo.slot)}
                        />
                    )}
                </div>
            </div>
        </article>
    );
}

const emptyTestimonial: Testimonial = { name: '', role: '', quote: '' };

function TestimonialForm({ testimonials }: { testimonials: Testimonial[] }) {
    const form = useForm({ testimonials });
    const items = form.data.testimonials;
    const errors = form.errors as Record<string, string | undefined>;

    const change = (index: number, changes: Partial<Testimonial>) =>
        form.setData(
            'testimonials',
            items.map((item, i) =>
                i === index ? { ...item, ...changes } : item,
            ),
        );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(saveTestimonials().url, { preserveScroll: true });
    };

    return (
        <Panel title="Testimoni">
            <form onSubmit={submit} className="grid gap-5 p-4">
                <p className="text-sm text-muted-foreground">
                    Tulis ucapan asli dari siswamu, dengan izinnya. Selama masih
                    kosong, bagian testimoni tidak muncul di beranda.
                </p>
                {items.map((item, index) => (
                    <fieldset
                        key={index}
                        className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2"
                    >
                        <legend className="px-1 text-sm font-semibold">
                            Testimoni {index + 1}
                        </legend>
                        <Field
                            id={`name-${index}`}
                            label="Nama"
                            error={errors[`testimonials.${index}.name`]}
                        >
                            <Input
                                id={`name-${index}`}
                                value={item.name}
                                maxLength={80}
                                onChange={(e) =>
                                    change(index, { name: e.target.value })
                                }
                            />
                        </Field>
                        <Field
                            id={`role-${index}`}
                            label="Keterangan (boleh kosong)"
                            error={errors[`testimonials.${index}.role`]}
                        >
                            <Input
                                id={`role-${index}`}
                                value={item.role ?? ''}
                                maxLength={80}
                                placeholder="Misalnya: Siswa kelas desain"
                                onChange={(e) =>
                                    change(index, { role: e.target.value })
                                }
                            />
                        </Field>
                        <div className="sm:col-span-2">
                            <Field
                                id={`quote-${index}`}
                                label="Ucapan"
                                error={errors[`testimonials.${index}.quote`]}
                            >
                                <Textarea
                                    id={`quote-${index}`}
                                    value={item.quote}
                                    maxLength={400}
                                    rows={3}
                                    onChange={(e) =>
                                        change(index, { quote: e.target.value })
                                    }
                                />
                            </Field>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="justify-self-start"
                            onClick={() =>
                                form.setData(
                                    'testimonials',
                                    items.filter((_, i) => i !== index),
                                )
                            }
                        >
                            <Trash2 /> Hapus
                        </Button>
                    </fieldset>
                ))}
                <div className="flex flex-wrap justify-between gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={items.length >= 6}
                        onClick={() =>
                            form.setData('testimonials', [
                                ...items,
                                emptyTestimonial,
                            ])
                        }
                    >
                        <Plus /> Tambah testimoni
                    </Button>
                    <Button disabled={form.processing || !form.isDirty}>
                        Simpan testimoni
                    </Button>
                </div>
            </form>
        </Panel>
    );
}

function Integrations({ items }: { items: Props['integrations'] }) {
    const missing = items.filter((item) => !item.ready).length;

    return (
        <Panel title="Layanan yang tersambung">
            <p className="border-b px-4 py-3 text-sm text-muted-foreground">
                {missing === 0
                    ? 'Semua kunci sudah terisi.'
                    : `${missing} belum lengkap. Isi kuncinya di file .env.`}
            </p>
            <ul className="divide-y">
                {items.map((item) => (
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
                            <span className="font-semibold">{item.name}</span>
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
    );
}
