import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { EmptyState, Page, Pagination } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { price } from '@/lib/format';
import { edit, store } from '@/routes/admin/courses';
import type { Paginated } from '@/types';

type CourseRow = {
    title: string;
    slug: string;
    price: number;
    lessons_count: number;
    enrollments_count: number;
    published: boolean;
};

export default function AdminCourses({
    courses,
}: {
    courses: Paginated<CourseRow>;
}) {
    const form = useForm({ title: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(store().url);
    };

    return (
        <>
            <Head title="Kelola kursus" />
            <Page title="Kelola kursus">
                <form onSubmit={submit} className="grid gap-1.5">
                    <div className="flex gap-2">
                        <Input
                            value={form.data.title}
                            onChange={(e) =>
                                form.setData('title', e.target.value)
                            }
                            placeholder="Judul kursus baru"
                            aria-label="Judul kursus baru"
                            className="max-w-md"
                            required
                        />
                        <Button disabled={form.processing}>Buat kursus</Button>
                    </div>
                    <InputError message={form.errors.title} />
                </form>
                {courses.data.length === 0 ? (
                    <EmptyState title="Belum ada kursus">
                        Tulis judulnya di atas. Kursus baru tersimpan sebagai
                        draf sampai kamu menerbitkannya.
                    </EmptyState>
                ) : (
                    <ul className="divide-y rounded-lg border bg-card">
                        {courses.data.map((course) => (
                            <li key={course.slug}>
                                <Link
                                    href={edit(course.slug)}
                                    className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3.5 hover:bg-accent"
                                >
                                    <span className="min-w-0">
                                        <span className="block font-semibold">
                                            {course.title}
                                        </span>
                                        <span className="text-sm text-muted-foreground tabular-nums">
                                            {course.lessons_count} materi,{' '}
                                            {course.enrollments_count} siswa
                                        </span>
                                    </span>
                                    <span className="sm:text-right">
                                        <span className="block font-semibold tabular-nums">
                                            {price(course.price)}
                                        </span>
                                        <span
                                            className={
                                                course.published
                                                    ? 'text-sm font-semibold text-success'
                                                    : 'text-sm text-muted-foreground'
                                            }
                                        >
                                            {course.published
                                                ? 'Terbit'
                                                : 'Draf'}
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                <Pagination page={courses} />
            </Page>
        </>
    );
}
