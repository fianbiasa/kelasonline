import { Head, Link, router } from '@inertiajs/react';
import { CircleHelp, FileText, Play } from 'lucide-react';
import { useState } from 'react';
import { CourseCover } from '@/components/course-cover';
import { PublicBand } from '@/components/public';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { VideoFrame } from '@/components/video-frame';
import { formatDateTime, price } from '@/lib/format';
import { lessonTypeLabels, levelLabels } from '@/lib/labels';
import { course as buy } from '@/routes/checkout';
import { show } from '@/routes/courses';
import { store as enroll } from '@/routes/enrollments';
import { show as learn } from '@/routes/learn';
import { index as plans } from '@/routes/plans';
import type { CourseCardData, LessonType, LiveSession } from '@/types';

type Props = {
    course: CourseCardData & {
        description_html: string;
        instructor_name: string | null;
        is_draft: boolean;
        sections: {
            id: number;
            title: string;
            lessons: {
                id: number;
                title: string;
                type: LessonType;
                duration_minutes: number | null;
                is_preview: boolean;
            }[];
        }[];
        live_sessions: LiveSession[];
    };
    action: 'learn' | 'enroll' | 'buy';
    preview: {
        title: string;
        embed_url: string | null;
        content_html: string;
    } | null;
};

const icons = { video: Play, text: FileText, quiz: CircleHelp };

export default function CourseShow({ course, action, preview }: Props) {
    const closePreview = () =>
        router.get(
            show(course.slug).url,
            {},
            { preserveScroll: true, replace: true },
        );

    return (
        <>
            <Head title={course.title}>
                <meta name="description" content={course.summary ?? ''} />
            </Head>
            <PublicBand
                title={course.title}
                description={
                    <>
                        <p>{course.summary}</p>
                        {course.instructor_name && (
                            <p className="mt-3 text-base text-foreground">
                                Pengajar:{' '}
                                <strong className="font-semibold">
                                    {course.instructor_name}
                                </strong>
                            </p>
                        )}
                    </>
                }
            >
                {course.is_draft && (
                    <p className="mt-6 inline-block rounded-full bg-secondary px-5 py-2.5 text-sm font-medium">
                        Kursus ini masih draf. Hanya admin yang bisa melihatnya.
                    </p>
                )}
            </PublicBand>
            <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
                <div className="min-w-0">
                    <div
                        className="materi"
                        dangerouslySetInnerHTML={{
                            __html: course.description_html,
                        }}
                    />

                    <h2 className="mt-12 mb-4 text-xl font-bold">Isi kursus</h2>
                    <div className="overflow-hidden rounded-2xl border bg-card">
                        {course.sections.map((section) => (
                            <section key={section.id}>
                                <h3 className="border-b bg-secondary/60 px-4 py-2.5 text-sm font-semibold">
                                    {section.title}
                                </h3>
                                <ul className="divide-y border-b last:border-b-0">
                                    {section.lessons.map((lesson) => {
                                        const Icon = icons[lesson.type];

                                        return (
                                            <li
                                                key={lesson.id}
                                                className="flex items-center gap-3 px-4 py-3 text-sm"
                                            >
                                                <Icon
                                                    className="size-4 shrink-0 text-muted-foreground"
                                                    aria-label={
                                                        lessonTypeLabels[
                                                            lesson.type
                                                        ]
                                                    }
                                                />
                                                <span className="min-w-0 flex-1">
                                                    {lesson.title}
                                                </span>
                                                {lesson.is_preview && (
                                                    <Link
                                                        href={show(
                                                            course.slug,
                                                            {
                                                                query: {
                                                                    pratinjau:
                                                                        lesson.id,
                                                                },
                                                            },
                                                        )}
                                                        preserveScroll
                                                        className="font-semibold text-link underline-offset-4 hover:underline"
                                                    >
                                                        Coba gratis
                                                    </Link>
                                                )}
                                                {lesson.duration_minutes && (
                                                    <span className="text-muted-foreground tabular-nums">
                                                        {
                                                            lesson.duration_minutes
                                                        }{' '}
                                                        mnt
                                                    </span>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>

                    {course.live_sessions.length > 0 && (
                        <>
                            <h2 className="mt-12 mb-4 text-xl font-bold">
                                Kelas live mendatang
                            </h2>
                            <ul className="grid gap-3">
                                {course.live_sessions.map((session) => (
                                    <li
                                        key={session.id}
                                        className="rounded-2xl border bg-card p-4"
                                    >
                                        <p className="font-semibold">
                                            {session.title}
                                        </p>
                                        <p className="mt-0.5 text-sm text-muted-foreground">
                                            {formatDateTime(session.starts_at)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>

                <aside className="order-first lg:order-none">
                    <div className="overflow-hidden rounded-3xl border bg-card shadow-xl shadow-[#14213d]/5 lg:sticky lg:top-24">
                        <CourseCover course={course} />
                        <div className="grid gap-4 p-5">
                            <p className="text-3xl font-bold tracking-tight">
                                {price(course.price)}
                            </p>
                            <MainAction course={course} action={action} />
                            <dl className="grid grid-cols-2 gap-3 border-t pt-4 text-sm">
                                <Fact label="Tingkat">
                                    {levelLabels[course.level]}
                                </Fact>
                                <Fact label="Materi">
                                    {course.lessons_count}
                                </Fact>
                                <Fact label="Kategori">
                                    {course.category ?? 'Umum'}
                                </Fact>
                                <Fact label="Sertifikat">
                                    Ya, setelah tamat
                                </Fact>
                            </dl>
                        </div>
                    </div>
                </aside>
            </div>

            <Dialog open={preview !== null} onOpenChange={closePreview}>
                <DialogContent
                    className="publik max-h-[90svh] overflow-y-auto sm:max-w-3xl"
                    aria-describedby={undefined}
                >
                    <DialogHeader>
                        <DialogTitle>{preview?.title}</DialogTitle>
                    </DialogHeader>
                    {preview?.embed_url && (
                        <VideoFrame
                            src={preview.embed_url}
                            title={preview.title}
                        />
                    )}
                    <div
                        className="materi"
                        dangerouslySetInnerHTML={{
                            __html: preview?.content_html ?? '',
                        }}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
}

function MainAction({ course, action }: Pick<Props, 'course' | 'action'>) {
    const [busy, setBusy] = useState(false);
    const post = (url: string) =>
        router.post(
            url,
            {},
            {
                onStart: () => setBusy(true),
                onFinish: () => setBusy(false),
            },
        );

    if (action === 'learn') {
        return (
            <Button size="lg" asChild>
                <Link href={learn({ course: course.slug })}>
                    Lanjutkan belajar
                </Link>
            </Button>
        );
    }

    if (action === 'enroll') {
        return (
            <Button
                size="lg"
                disabled={busy}
                onClick={() => post(enroll(course.slug).url)}
            >
                Mulai belajar
            </Button>
        );
    }

    return (
        <div className="grid gap-2">
            <Button
                size="lg"
                disabled={busy}
                onClick={() => post(buy(course.slug).url)}
            >
                {busy ? 'Menyiapkan QRIS…' : 'Beli kursus ini'}
            </Button>
            {course.in_subscription && (
                <Button variant="outline" asChild>
                    <Link href={plans()}>Buka lewat langganan</Link>
                </Button>
            )}
        </div>
    );
}

function Fact({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold">{children}</dd>
        </div>
    );
}
