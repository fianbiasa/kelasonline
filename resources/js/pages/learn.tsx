import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    CircleHelp,
    FileText,
    ListTree,
    Play,
} from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { EmptyState, ProgressBar } from '@/components/page';
import type { QuizData } from '@/components/quiz';
import { Quiz } from '@/components/quiz';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { VideoFrame } from '@/components/video-frame';
import { formatDateTime } from '@/lib/format';
import { lessonTypeLabels } from '@/lib/labels';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { verify } from '@/routes/certificates';
import { complete, quiz as quizRoute, show } from '@/routes/learn';
import type { LessonType, LiveSession } from '@/types';

type LessonItem = {
    id: number;
    title: string;
    type: LessonType;
    duration_minutes: number | null;
    done: boolean;
};

type Props = {
    course: {
        title: string;
        slug: string;
        sections: { id: number; title: string; lessons: LessonItem[] }[];
        live_sessions: (LiveSession & {
            meeting_url: string | null;
            recording_url: string | null;
        })[];
        done_count: number;
        lessons_count: number;
    };
    lesson:
        | (LessonItem & {
              embed_url: string | null;
              content_html: string;
              quiz: QuizData | null;
              previous_id: number | null;
              next_id: number | null;
          })
        | null;
    certificate: string | null;
};

const icons = { video: Play, text: FileText, quiz: CircleHelp };

export default function Learn({ course, lesson, certificate }: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [busy, setBusy] = useState(false);

    const to = (id: number) => show({ course: course.slug, lesson: id });

    const finish = () => {
        if (!lesson) {
            return;
        }

        router.post(
            complete({ course: course.slug, lesson: lesson.id }).url,
            {},
            {
                onStart: () => setBusy(true),
                onFinish: () => setBusy(false),
            },
        );
    };

    const outline = (
        <Outline
            course={course}
            currentId={lesson?.id}
            onNavigate={() => setMenuOpen(false)}
        />
    );

    return (
        <>
            <Head
                title={
                    lesson ? `${lesson.title}, ${course.title}` : course.title
                }
            />
            <div className="flex min-h-svh flex-col">
                <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-card px-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={dashboard()} aria-label="Ke Kursusku">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <AppLogoIcon className="hidden size-6 sm:block" />
                    <p className="min-w-0 flex-1 truncate font-semibold">
                        {course.title}
                    </p>
                    <div className="hidden w-48 items-center gap-3 sm:flex">
                        <div className="flex-1">
                            <ProgressBar
                                value={course.done_count}
                                max={course.lessons_count}
                            />
                        </div>
                        <span className="text-sm text-muted-foreground tabular-nums">
                            {course.done_count}/{course.lessons_count}
                        </span>
                    </div>
                    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="lg:hidden"
                            >
                                <ListTree /> Isi
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            className="overflow-y-auto"
                            aria-describedby={undefined}
                        >
                            <SheetHeader>
                                <SheetTitle>Isi kursus</SheetTitle>
                            </SheetHeader>
                            <div className="px-2 pb-6">{outline}</div>
                        </SheetContent>
                    </Sheet>
                </header>

                <div className="flex flex-1">
                    <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-80 shrink-0 overflow-y-auto border-r bg-card p-3 lg:block">
                        {outline}
                    </aside>
                    <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
                        <div className="mx-auto grid max-w-4xl gap-6">
                            {certificate && (
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-primary p-4 text-primary-foreground">
                                    <p className="font-semibold">
                                        Kursus ini sudah kamu tamatkan.
                                    </p>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        asChild
                                    >
                                        <Link href={verify(certificate)}>
                                            Lihat sertifikat
                                        </Link>
                                    </Button>
                                </div>
                            )}
                            {lesson ? (
                                <>
                                    {lesson.type === 'video' && (
                                        <VideoFrame
                                            src={lesson.embed_url}
                                            title={lesson.title}
                                        />
                                    )}
                                    <h1 className="text-2xl font-bold tracking-tight text-balance">
                                        {lesson.title}
                                    </h1>
                                    {lesson.content_html && (
                                        <div
                                            className="materi"
                                            dangerouslySetInnerHTML={{
                                                __html: lesson.content_html,
                                            }}
                                        />
                                    )}
                                    {lesson.quiz && (
                                        <Quiz
                                            key={lesson.id}
                                            quiz={lesson.quiz}
                                            submitUrl={
                                                quizRoute({
                                                    course: course.slug,
                                                    lesson: lesson.id,
                                                }).url
                                            }
                                        />
                                    )}
                                    <nav
                                        aria-label="Materi"
                                        className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"
                                    >
                                        {lesson.previous_id ? (
                                            <Button variant="outline" asChild>
                                                <Link
                                                    href={to(
                                                        lesson.previous_id,
                                                    )}
                                                >
                                                    Sebelumnya
                                                </Link>
                                            </Button>
                                        ) : (
                                            <span />
                                        )}
                                        {lesson.type !== 'quiz' &&
                                        !lesson.done ? (
                                            <Button
                                                disabled={busy}
                                                onClick={finish}
                                            >
                                                <Check />
                                                {lesson.next_id
                                                    ? 'Selesai, lanjut'
                                                    : 'Tandai selesai'}
                                            </Button>
                                        ) : (
                                            lesson.next_id && (
                                                <Button
                                                    variant={
                                                        lesson.done
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    asChild
                                                >
                                                    <Link
                                                        href={to(
                                                            lesson.next_id,
                                                        )}
                                                    >
                                                        Berikutnya
                                                    </Link>
                                                </Button>
                                            )
                                        )}
                                    </nav>
                                </>
                            ) : (
                                <EmptyState title="Materinya belum ada">
                                    Pengajar sedang menyiapkan isi kursus ini.
                                </EmptyState>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}

function Outline({
    course,
    currentId,
    onNavigate,
}: {
    course: Props['course'];
    currentId?: number;
    onNavigate: () => void;
}) {
    return (
        <div className="grid gap-5 text-sm">
            {course.sections.map((section) => (
                <section key={section.id}>
                    <h2 className="px-2 pb-1.5 font-semibold">
                        {section.title}
                    </h2>
                    <ul>
                        {section.lessons.map((lesson) => {
                            const Icon = lesson.done
                                ? Check
                                : icons[lesson.type];
                            const current = lesson.id === currentId;

                            return (
                                <li key={lesson.id}>
                                    <Link
                                        href={show({
                                            course: course.slug,
                                            lesson: lesson.id,
                                        })}
                                        onClick={onNavigate}
                                        aria-current={
                                            current ? 'page' : undefined
                                        }
                                        className={cn(
                                            'flex items-center gap-2.5 rounded-md px-2 py-2 hover:bg-accent',
                                            current &&
                                                'bg-secondary font-semibold text-secondary-foreground',
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                'size-4 shrink-0 text-muted-foreground',
                                                lesson.done && 'text-success',
                                            )}
                                            aria-label={
                                                lesson.done
                                                    ? 'Selesai'
                                                    : lessonTypeLabels[
                                                          lesson.type
                                                      ]
                                            }
                                        />
                                        <span className="min-w-0 flex-1">
                                            {lesson.title}
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
            {course.live_sessions.length > 0 && (
                <section>
                    <h2 className="px-2 pb-1.5 font-semibold">Kelas live</h2>
                    <ul className="grid gap-2">
                        {course.live_sessions.map((session) => (
                            <li
                                key={session.id}
                                className="rounded-md border px-3 py-2.5"
                            >
                                <p className="font-medium">{session.title}</p>
                                <p className="text-xs text-muted-foreground">
                                    {formatDateTime(session.starts_at)}
                                </p>
                                {session.meeting_url && (
                                    <a
                                        href={session.meeting_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-1.5 inline-block font-semibold text-primary underline-offset-4 hover:underline"
                                    >
                                        Masuk ke kelas
                                    </a>
                                )}
                                {session.recording_url && (
                                    <Dialog>
                                        <DialogTrigger className="mt-1.5 block font-semibold text-primary underline-offset-4 hover:underline">
                                            Tonton rekaman
                                        </DialogTrigger>
                                        <DialogContent
                                            className="sm:max-w-3xl"
                                            aria-describedby={undefined}
                                        >
                                            <DialogHeader>
                                                <DialogTitle>
                                                    {session.title}
                                                </DialogTitle>
                                            </DialogHeader>
                                            <VideoFrame
                                                src={session.recording_url}
                                                title={session.title}
                                            />
                                        </DialogContent>
                                    </Dialog>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
