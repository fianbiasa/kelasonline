import { Head, Link } from '@inertiajs/react';
import { CourseCover } from '@/components/course-cover';
import { EmptyState, Page, Panel, ProgressBar } from '@/components/page';
import { Button } from '@/components/ui/button';
import { formatDate, formatDateTime } from '@/lib/format';
import { index as coursesIndex, show } from '@/routes/courses';
import { show as learn } from '@/routes/learn';
import type { CourseCardData, LiveSession } from '@/types';

type Props = {
    courses: (CourseCardData & {
        done_count: number;
        completed: boolean;
        locked: boolean;
    })[];
    liveSessions: (LiveSession & {
        course: { title: string; slug: string };
    })[];
    subscriptionEndsAt: string | null;
};

export default function Dashboard({
    courses,
    liveSessions,
    subscriptionEndsAt,
}: Props) {
    return (
        <>
            <Head title="Kursusku" />
            <Page
                title="Kursusku"
                description={
                    subscriptionEndsAt
                        ? `Langgananmu aktif sampai ${formatDate(subscriptionEndsAt)}.`
                        : undefined
                }
            >
                {liveSessions.length > 0 && (
                    <Panel title="Kelas live berikutnya">
                        <ul className="divide-y">
                            {liveSessions.map((session) => (
                                <li
                                    key={session.id}
                                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                >
                                    <div>
                                        <p className="font-semibold">
                                            {session.title}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {session.course.title},{' '}
                                            {formatDateTime(session.starts_at)}
                                        </p>
                                    </div>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link
                                            href={learn({
                                                course: session.course.slug,
                                            })}
                                        >
                                            Buka kelas
                                        </Link>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                )}
                {courses.length === 0 ? (
                    <EmptyState
                        title="Kamu belum mengikuti kursus"
                        action={
                            <Button asChild>
                                <Link href={coursesIndex()}>Cari kursus</Link>
                            </Button>
                        }
                    >
                        Kursus yang kamu ikuti akan muncul di sini beserta
                        progresnya.
                    </EmptyState>
                ) : (
                    <ul className="grid gap-4">
                        {courses.map((course) => (
                            <li
                                key={course.slug}
                                className="grid gap-4 rounded-lg border bg-card p-4 sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-center"
                            >
                                <CourseCover
                                    course={course}
                                    className="rounded-md"
                                />
                                <div className="grid gap-2">
                                    <h2 className="text-lg leading-snug font-bold">
                                        {course.title}
                                    </h2>
                                    <ProgressBar
                                        value={course.done_count}
                                        max={course.lessons_count}
                                    />
                                    <p className="text-sm text-muted-foreground tabular-nums">
                                        {course.completed
                                            ? 'Sudah tamat'
                                            : `${course.done_count} dari ${course.lessons_count} materi selesai`}
                                        {course.locked &&
                                            '. Langgananmu sudah berakhir.'}
                                    </p>
                                </div>
                                <Button
                                    variant={
                                        course.completed || course.locked
                                            ? 'outline'
                                            : 'default'
                                    }
                                    asChild
                                >
                                    <Link
                                        href={
                                            course.locked
                                                ? show(course.slug)
                                                : learn({ course: course.slug })
                                        }
                                    >
                                        {course.locked
                                            ? 'Buka lagi aksesnya'
                                            : course.completed
                                              ? 'Lihat lagi'
                                              : 'Lanjutkan'}
                                    </Link>
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </Page>
        </>
    );
}
