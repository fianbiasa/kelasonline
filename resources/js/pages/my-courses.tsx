import { Head, Link } from '@inertiajs/react';
import { CourseCover } from '@/components/course-cover';
import { EmptyState, Page, ProgressBar } from '@/components/page';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { index as coursesIndex, show } from '@/routes/courses';
import { show as learn } from '@/routes/learn';
import type { EnrolledCourse } from '@/types';

type Props = {
    courses: EnrolledCourse[];
    subscriptionEndsAt: string | null;
};

export default function MyCourses({ courses, subscriptionEndsAt }: Props) {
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
                actions={
                    courses.length > 0 && (
                        <Button variant="outline" asChild>
                            <Link href={coursesIndex()}>Cari kursus lain</Link>
                        </Button>
                    )
                }
            >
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
                    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {courses.map((course) => (
                            <li
                                key={course.slug}
                                className="flex flex-col overflow-hidden rounded-xl border bg-card"
                            >
                                <CourseCover course={course} />
                                <div className="flex flex-1 flex-col gap-3 p-4">
                                    <h2 className="leading-snug font-bold">
                                        {course.title}
                                    </h2>
                                    <div className="mt-auto grid gap-2">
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
                                        <Button
                                            variant={
                                                course.completed ||
                                                course.locked
                                                    ? 'outline'
                                                    : 'default'
                                            }
                                            asChild
                                        >
                                            <Link
                                                href={
                                                    course.locked
                                                        ? show(course.slug)
                                                        : learn({
                                                              course: course.slug,
                                                          })
                                                }
                                            >
                                                {course.locked
                                                    ? 'Buka lagi aksesnya'
                                                    : course.completed
                                                      ? 'Lihat lagi'
                                                      : 'Lanjutkan'}
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Page>
        </>
    );
}
