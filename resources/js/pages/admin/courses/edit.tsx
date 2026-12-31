import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import { ConfirmButton } from '@/components/confirm-button';
import { CheckField, Field } from '@/components/field';
import InputError from '@/components/input-error';
import { EmptyState, Page, Panel } from '@/components/page';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { prepareImage } from '@/lib/image';
import { lessonTypeLabels, levelLabels } from '@/lib/labels';
import { destroy, update } from '@/routes/admin/courses';
import {
    destroy as destroyLesson,
    edit as editLesson,
    move as moveLesson,
    store as storeLesson,
} from '@/routes/admin/lessons';
import {
    destroy as destroyLive,
    store as storeLive,
    update as updateLive,
} from '@/routes/admin/live';
import {
    destroy as destroySection,
    move as moveSection,
    store as storeSection,
    update as updateSection,
} from '@/routes/admin/sections';
import { show } from '@/routes/courses';
import type { CourseLevel, LessonType } from '@/types';

type Section = {
    id: number;
    title: string;
    lessons: {
        id: number;
        title: string;
        type: LessonType;
        is_preview: boolean;
    }[];
};

type Live = {
    id: number;
    title: string;
    description: string | null;
    starts_at: string;
    duration_minutes: number;
    meeting_url: string | null;
    recording_video_id: string | null;
};

type Course = {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    description: string | null;
    instructor_name: string | null;
    category_id: number | null;
    level: CourseLevel;
    price: number;
    in_subscription: boolean;
    published: boolean;
    thumbnail: string | null;
    sections: Section[];
    live_sessions: Live[];
};

type Props = { course: Course; categories: { id: number; name: string }[] };

export default function AdminCourseEdit({ course, categories }: Props) {
    return (
        <>
            <Head title={`Kelola ${course.title}`} />
            <Page
                title={course.title}
                description={
                    course.published
                        ? 'Terbit, bisa dilihat semua orang.'
                        : 'Draf, hanya admin yang bisa melihatnya.'
                }
                actions={
                    <Button variant="outline" asChild>
                        <Link href={show(course.slug)}>Lihat halamannya</Link>
                    </Button>
                }
            >
                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
                    <div className="grid gap-6">
                        <Curriculum course={course} />
                        <LivePanel course={course} />
                    </div>
                    <Details
                        key={course.slug}
                        course={course}
                        categories={categories}
                    />
                </div>
            </Page>
        </>
    );
}

function Curriculum({ course }: { course: Course }) {
    const form = useForm({ title: '' });

    const add = (event: FormEvent) => {
        event.preventDefault();
        form.post(storeSection(course.slug).url, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <Panel title="Kurikulum">
            <div className="grid gap-4 p-4">
                {course.sections.length === 0 && (
                    <EmptyState title="Mulai dari bab pertama">
                        Kursus tersusun dari bab, dan tiap bab berisi materi
                        video, bacaan, atau kuis.
                    </EmptyState>
                )}
                {course.sections.map((section, index) => (
                    <SectionEditor
                        key={section.id}
                        section={section}
                        first={index === 0}
                        last={index === course.sections.length - 1}
                    />
                ))}
                <form onSubmit={add} className="grid gap-1.5">
                    <div className="flex gap-2">
                        <Input
                            value={form.data.title}
                            onChange={(e) =>
                                form.setData('title', e.target.value)
                            }
                            placeholder="Nama bab baru"
                            aria-label="Nama bab baru"
                            required
                        />
                        <Button variant="outline" disabled={form.processing}>
                            <Plus /> Tambah bab
                        </Button>
                    </div>
                    <InputError message={form.errors.title} />
                </form>
            </div>
        </Panel>
    );
}

function MoveButtons({
    url,
    name,
    first,
    last,
}: {
    url: string;
    name: string;
    first: boolean;
    last: boolean;
}) {
    const move = (direction: 'up' | 'down') =>
        router.patch(url, { direction }, { preserveScroll: true });

    return (
        <>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={first}
                onClick={() => move('up')}
                aria-label={`Naikkan ${name}`}
            >
                <ArrowUp />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={last}
                onClick={() => move('down')}
                aria-label={`Turunkan ${name}`}
            >
                <ArrowDown />
            </Button>
        </>
    );
}

function SectionEditor({
    section,
    first,
    last,
}: {
    section: Section;
    first: boolean;
    last: boolean;
}) {
    const [renaming, setRenaming] = useState(false);
    const rename = useForm({ title: section.title });
    const lesson = useForm<{ title: string; type: LessonType }>({
        title: '',
        type: 'video',
    });

    const saveName = (event: FormEvent) => {
        event.preventDefault();
        rename.patch(updateSection(section.id).url, {
            preserveScroll: true,
            onSuccess: () => setRenaming(false),
        });
    };

    const addLesson = (event: FormEvent) => {
        event.preventDefault();
        lesson.post(storeLesson(section.id).url);
    };

    return (
        <section className="rounded-md border">
            <div className="flex items-center gap-1 border-b bg-secondary/60 py-1 pr-1 pl-4">
                {renaming ? (
                    <form onSubmit={saveName} className="flex flex-1 gap-2">
                        <Input
                            value={rename.data.title}
                            onChange={(e) =>
                                rename.setData('title', e.target.value)
                            }
                            aria-label="Nama bab"
                            required
                        />
                        <Button size="sm" className="h-9">
                            Simpan
                        </Button>
                    </form>
                ) : (
                    <h3 className="min-w-0 flex-1 font-semibold">
                        {section.title}
                    </h3>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setRenaming(!renaming)}
                    aria-label={`Ganti nama ${section.title}`}
                >
                    <Pencil />
                </Button>
                <MoveButtons
                    url={moveSection(section.id).url}
                    name={section.title}
                    first={first}
                    last={last}
                />
                <ConfirmButton
                    trigger={
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Hapus ${section.title}`}
                        >
                            <Trash2 />
                        </Button>
                    }
                    title={`Hapus bab "${section.title}"?`}
                    description={`${section.lessons.length} materi di dalamnya ikut terhapus, termasuk progres dan nilai siswa pada materi itu. Ini tidak bisa dibatalkan.`}
                    confirmLabel="Hapus bab"
                    request={destroySection(section.id)}
                />
            </div>
            <ul className="divide-y">
                {section.lessons.map((item, index) => (
                    <li
                        key={item.id}
                        className="flex items-center gap-1 py-1 pr-1 pl-4 text-sm"
                    >
                        <Link
                            href={editLesson(item.id)}
                            className="min-w-0 flex-1 py-1.5 font-medium underline-offset-4 hover:underline"
                        >
                            {item.title}
                            <span className="ml-2 font-normal text-muted-foreground">
                                {lessonTypeLabels[item.type]}
                                {item.is_preview && ', bisa dicoba gratis'}
                            </span>
                        </Link>
                        <MoveButtons
                            url={moveLesson(item.id).url}
                            name={item.title}
                            first={index === 0}
                            last={index === section.lessons.length - 1}
                        />
                        <ConfirmButton
                            trigger={
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Hapus ${item.title}`}
                                >
                                    <Trash2 />
                                </Button>
                            }
                            title={`Hapus materi "${item.title}"?`}
                            description="Progres dan nilai siswa pada materi ini ikut terhapus. Ini tidak bisa dibatalkan."
                            confirmLabel="Hapus materi"
                            request={destroyLesson(item.id)}
                        />
                    </li>
                ))}
            </ul>
            <form
                onSubmit={addLesson}
                className="flex flex-wrap gap-2 border-t p-3"
            >
                <NativeSelect
                    value={lesson.data.type}
                    onChange={(e) =>
                        lesson.setData('type', e.target.value as LessonType)
                    }
                    aria-label="Jenis materi"
                    className="w-auto"
                >
                    {Object.entries(lessonTypeLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </NativeSelect>
                <Input
                    value={lesson.data.title}
                    onChange={(e) => lesson.setData('title', e.target.value)}
                    placeholder="Judul materi baru"
                    aria-label="Judul materi baru"
                    className="min-w-40 flex-1"
                    required
                />
                <Button variant="outline" disabled={lesson.processing}>
                    <Plus /> Tambah materi
                </Button>
                <InputError message={lesson.errors.title} />
            </form>
        </section>
    );
}

function Details({ course, categories }: Props) {
    const form = useForm({
        _method: 'put',
        title: course.title,
        slug: course.slug,
        summary: course.summary ?? '',
        description: course.description ?? '',
        instructor_name: course.instructor_name ?? '',
        category_id: course.category_id?.toString() ?? '',
        level: course.level,
        price: course.price.toString(),
        in_subscription: course.in_subscription,
        published: course.published,
        thumbnail: null as File | null,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        // File hanya bisa dikirim lewat POST, jadi PUT dititipkan di _method.
        form.post(update(course.slug).url, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const pickThumbnail = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        form.clearErrors('thumbnail');

        try {
            form.setData(
                'thumbnail',
                file ? (await prepareImage(file, 1280)).file : null,
            );
        } catch {
            form.setError(
                'thumbnail',
                'Gambar ini tidak bisa dibaca. Pakai JPG, PNG, atau WebP.',
            );
        }
    };

    return (
        <Panel title="Detail kursus">
            <form onSubmit={submit} className="grid gap-5 p-4">
                <CheckField
                    id="published"
                    label="Terbitkan kursus"
                    hint="Tampil di katalog dan bisa dibeli."
                    checked={form.data.published}
                    onChange={(value) => form.setData('published', value)}
                    error={form.errors.published}
                />
                <Field id="title" label="Judul" error={form.errors.title}>
                    <Input
                        id="title"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        required
                    />
                </Field>
                <Field
                    id="slug"
                    label="Alamat"
                    hint={`/kursus/${form.data.slug}`}
                    error={form.errors.slug}
                >
                    <Input
                        id="slug"
                        value={form.data.slug}
                        onChange={(e) => form.setData('slug', e.target.value)}
                        required
                    />
                </Field>
                <Field
                    id="summary"
                    label="Ringkasan"
                    hint="Satu atau dua kalimat, tampil di kartu kursus."
                    error={form.errors.summary}
                >
                    <Textarea
                        id="summary"
                        value={form.data.summary}
                        onChange={(e) =>
                            form.setData('summary', e.target.value)
                        }
                        maxLength={300}
                        className="min-h-20"
                    />
                </Field>
                <Field
                    id="description"
                    label="Deskripsi"
                    hint="Mendukung Markdown."
                    error={form.errors.description}
                >
                    <Textarea
                        id="description"
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                        className="min-h-40"
                    />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                        id="price"
                        label="Harga (Rp)"
                        hint="Isi 0 untuk kursus gratis."
                        error={form.errors.price}
                    >
                        <Input
                            id="price"
                            type="number"
                            min={0}
                            value={form.data.price}
                            onChange={(e) =>
                                form.setData('price', e.target.value)
                            }
                            required
                        />
                    </Field>
                    <Field id="level" label="Tingkat" error={form.errors.level}>
                        <NativeSelect
                            id="level"
                            value={form.data.level}
                            onChange={(e) =>
                                form.setData(
                                    'level',
                                    e.target.value as CourseLevel,
                                )
                            }
                        >
                            {Object.entries(levelLabels).map(
                                ([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ),
                            )}
                        </NativeSelect>
                    </Field>
                    <Field
                        id="category"
                        label="Kategori"
                        error={form.errors.category_id}
                    >
                        <NativeSelect
                            id="category"
                            value={form.data.category_id}
                            onChange={(e) =>
                                form.setData('category_id', e.target.value)
                            }
                        >
                            <option value="">Tanpa kategori</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </NativeSelect>
                    </Field>
                    <Field
                        id="instructor"
                        label="Pengajar"
                        error={form.errors.instructor_name}
                    >
                        <Input
                            id="instructor"
                            value={form.data.instructor_name}
                            onChange={(e) =>
                                form.setData('instructor_name', e.target.value)
                            }
                        />
                    </Field>
                </div>
                <CheckField
                    id="in_subscription"
                    label="Termasuk dalam langganan"
                    hint="Pelanggan aktif bisa membukanya tanpa membeli lagi."
                    checked={form.data.in_subscription}
                    onChange={(value) => form.setData('in_subscription', value)}
                />
                <Field
                    id="thumbnail"
                    label="Gambar sampul"
                    hint="JPG, PNG, atau WebP, paling pas rasio 16:9. Kalau kosong, dibuatkan sampul otomatis."
                    error={form.errors.thumbnail}
                >
                    {course.thumbnail && (
                        <img
                            src={course.thumbnail}
                            alt="Sampul saat ini"
                            className="aspect-video w-full rounded-md object-cover"
                        />
                    )}
                    <Input
                        id="thumbnail"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void pickThumbnail(e)}
                    />
                </Field>
                <div className="flex justify-between gap-3 border-t pt-4">
                    <Button disabled={form.processing}>Simpan kursus</Button>
                    <ConfirmButton
                        trigger={
                            <Button type="button" variant="ghost">
                                Hapus kursus
                            </Button>
                        }
                        title="Hapus kursus ini?"
                        description="Semua bab, materi, dan jadwal live di dalamnya ikut terhapus. Kursus yang sudah punya siswa atau pesanan tidak bisa dihapus."
                        confirmLabel="Hapus kursus"
                        request={destroy(course.slug)}
                    />
                </div>
            </form>
        </Panel>
    );
}

function LivePanel({ course }: { course: Course }) {
    return (
        <Panel
            title="Kelas live"
            actions={
                <LiveDialog
                    url={storeLive(course.slug).url}
                    method="post"
                    trigger={
                        <Button variant="outline" size="sm">
                            <Plus /> Tambah jadwal
                        </Button>
                    }
                />
            }
        >
            {course.live_sessions.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">
                    Belum ada jadwal. Siswa diingatkan satu jam sebelum kelas
                    dimulai.
                </p>
            ) : (
                <ul className="divide-y">
                    {course.live_sessions.map((session) => (
                        <li
                            key={session.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                        >
                            <span>
                                <span className="block font-semibold">
                                    {session.title}
                                </span>
                                <span className="text-muted-foreground tabular-nums">
                                    {session.starts_at.replace('T', ' pukul ')}{' '}
                                    WIB, {session.duration_minutes} menit
                                </span>
                            </span>
                            <span className="flex gap-1">
                                <LiveDialog
                                    url={updateLive(session.id).url}
                                    method="put"
                                    session={session}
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
                                            aria-label={`Hapus ${session.title}`}
                                        >
                                            <Trash2 />
                                        </Button>
                                    }
                                    title={`Hapus jadwal "${session.title}"?`}
                                    description="Siswa tidak akan melihat jadwal ini atau rekamannya lagi."
                                    confirmLabel="Hapus jadwal"
                                    request={destroyLive(session.id)}
                                />
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}

function LiveDialog({
    url,
    method,
    session,
    trigger,
}: {
    url: string;
    method: 'post' | 'put';
    session?: Live;
    trigger: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        title: session?.title ?? '',
        description: session?.description ?? '',
        starts_at: session?.starts_at ?? '',
        duration_minutes: (session?.duration_minutes ?? 60).toString(),
        meeting_url: session?.meeting_url ?? '',
        recording_video_id: session?.recording_video_id ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(method, url, {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);

                if (!session) {
                    form.reset();
                }
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent
                className="max-h-[90svh] overflow-y-auto"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>
                        {session ? 'Ubah kelas live' : 'Kelas live baru'}
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <Field
                        id="live-title"
                        label="Judul"
                        error={form.errors.title}
                    >
                        <Input
                            id="live-title"
                            value={form.data.title}
                            onChange={(e) =>
                                form.setData('title', e.target.value)
                            }
                            required
                        />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            id="live-start"
                            label="Mulai (WIB)"
                            error={form.errors.starts_at}
                        >
                            <Input
                                id="live-start"
                                type="datetime-local"
                                value={form.data.starts_at}
                                onChange={(e) =>
                                    form.setData('starts_at', e.target.value)
                                }
                                required
                            />
                        </Field>
                        <Field
                            id="live-duration"
                            label="Durasi (menit)"
                            error={form.errors.duration_minutes}
                        >
                            <Input
                                id="live-duration"
                                type="number"
                                min={5}
                                value={form.data.duration_minutes}
                                onChange={(e) =>
                                    form.setData(
                                        'duration_minutes',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </Field>
                    </div>
                    <Field
                        id="live-url"
                        label="Link Zoom atau Google Meet"
                        hint="Hanya terlihat oleh siswa kursus ini."
                        error={form.errors.meeting_url}
                    >
                        <Input
                            id="live-url"
                            type="url"
                            value={form.data.meeting_url}
                            onChange={(e) =>
                                form.setData('meeting_url', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="live-description"
                        label="Keterangan"
                        error={form.errors.description}
                    >
                        <Textarea
                            id="live-description"
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                            className="min-h-20"
                        />
                    </Field>
                    <Field
                        id="live-recording"
                        label="Rekaman"
                        hint="Video ID atau link Bunny Stream, diisi setelah kelas selesai."
                        error={form.errors.recording_video_id}
                    >
                        <Input
                            id="live-recording"
                            value={form.data.recording_video_id}
                            onChange={(e) =>
                                form.setData(
                                    'recording_video_id',
                                    e.target.value,
                                )
                            }
                        />
                    </Field>
                    <Button disabled={form.processing}>Simpan jadwal</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
