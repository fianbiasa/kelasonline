import { Head, Link } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    CircleCheckBig,
    CircleHelp,
    Compass,
    CreditCard,
    ReceiptText,
    UserRound,
} from 'lucide-react';
import type { Point } from '@/components/charts';
import { ColumnChart, Ring } from '@/components/charts';
import { CourseCover } from '@/components/course-cover';
import {
    DashboardGrid,
    GreetingBanner,
    QuickLinks,
    RecentNotifications,
    Reminders,
    SideCard,
    StatCard,
    StatRow,
    Widget,
    WidgetEmpty,
    WidgetGrid,
} from '@/components/dashboard';
import { ProgressBar } from '@/components/page';
import { Schedule } from '@/components/schedule';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { show as account } from '@/routes/account';
import { index as certificates } from '@/routes/certificates';
import { index as coursesIndex, show } from '@/routes/courses';
import { index as enrollments } from '@/routes/enrollments';
import { show as learn } from '@/routes/learn';
import { index as orders } from '@/routes/orders';
import { index as plans } from '@/routes/plans';
import type {
    EnrolledCourse,
    Reminder,
    ScheduleItem,
    SitePhoto,
} from '@/types';

type Props = {
    photo: SitePhoto;
    stats: {
        courses: { value: number; completed: number; trend: Point[] };
        lessons: { value: number; total: number; trend: Point[] };
        quiz: { value: number | null; count: number; trend: Point[] };
        certificates: { value: number; trend: Point[] };
    };
    activity: Point[];
    courses: EnrolledCourse[];
    quizzes: {
        id: number;
        title: string;
        course: { title: string; slug: string };
        lesson_id: number;
        score: number;
        passed: boolean;
    }[];
    sessions: ScheduleItem[];
    reminders: Reminder[];
    subscriptionEndsAt: string | null;
};

const quickLinks = [
    { title: 'Kursusku', href: enrollments(), icon: BookOpen, tone: 'blue' },
    { title: 'Jelajahi', href: coursesIndex(), icon: Compass, tone: 'violet' },
    { title: 'Sertifikat', href: certificates(), icon: Award, tone: 'green' },
    { title: 'Langganan', href: plans(), icon: CreditCard, tone: 'amber' },
    { title: 'Pesanan', href: orders(), icon: ReceiptText, tone: 'blue' },
    { title: 'Akun', href: account(), icon: UserRound, tone: 'violet' },
] as const;

export default function Dashboard({
    photo,
    stats,
    activity,
    courses,
    quizzes,
    sessions,
    reminders,
    subscriptionEndsAt,
}: Props) {
    const next = courses.find((course) => !course.completed && !course.locked);
    const left = stats.lessons.total - stats.lessons.value;

    return (
        <>
            <Head title="Dashboard" />
            <DashboardGrid
                title="Dashboard"
                aside={
                    <>
                        <Schedule
                            sessions={sessions}
                            empty="Belum ada kelas live terjadwal di kursusmu."
                        />
                        <Reminders
                            items={reminders}
                            empty="Tidak ada yang mendesak. Selamat belajar!"
                        />
                    </>
                }
            >
                <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-[minmax(0,1fr)_15rem]">
                    <GreetingBanner
                        photo={photo}
                        lead="Sedikit demi sedikit, yang penting sampai."
                        action={
                            next
                                ? {
                                      label: 'Lanjut belajar',
                                      href: learn({ course: next.slug }),
                                  }
                                : { label: 'Cari kursus', href: coursesIndex() }
                        }
                    >
                        {courses.length === 0
                            ? 'Kamu belum mengikuti kursus. Yuk pilih yang pertama.'
                            : left > 0
                              ? `Masih ada ${left} materi yang menunggumu.`
                              : 'Semua materimu sudah selesai. Keren!'}
                    </GreetingBanner>
                    <div className="grid gap-5 @md:grid-cols-2 @2xl:grid-cols-1">
                        <SideCard
                            tone="blue"
                            icon={Compass}
                            title="Jelajahi kursus"
                            action={{
                                label: 'Lihat katalog',
                                href: coursesIndex(),
                            }}
                        >
                            Temukan topik baru yang ingin kamu kuasai.
                        </SideCard>
                        <SideCard
                            tone="violet"
                            icon={CreditCard}
                            title="Langganan"
                            action={{
                                label: subscriptionEndsAt
                                    ? 'Perpanjang'
                                    : 'Lihat paket',
                                href: plans(),
                            }}
                        >
                            {subscriptionEndsAt
                                ? `Aktif sampai ${formatDate(subscriptionEndsAt)}.`
                                : 'Buka banyak kursus dengan sekali bayar.'}
                        </SideCard>
                    </div>
                </div>

                <StatRow>
                    <StatCard
                        tone="blue"
                        icon={BookOpen}
                        label="Kursus diikuti"
                        value={stats.courses.value.toString()}
                        note={`${stats.courses.completed} sudah tamat`}
                        trendLabel="Jumlah kursus, 8 minggu terakhir"
                        trend={stats.courses.trend}
                    />
                    <StatCard
                        tone="green"
                        icon={CircleCheckBig}
                        label="Materi selesai"
                        value={stats.lessons.value.toString()}
                        note={`Dari ${stats.lessons.total} materi`}
                        trendLabel="Materi selesai per hari, 14 hari terakhir"
                        trend={stats.lessons.trend}
                    />
                    <StatCard
                        tone="violet"
                        icon={CircleHelp}
                        label="Rata-rata kuis"
                        value={stats.quiz.value?.toString() ?? '–'}
                        note={
                            stats.quiz.count > 0
                                ? `Nilai terbaik dari ${stats.quiz.count} kuis`
                                : 'Belum mengerjakan kuis'
                        }
                        trendLabel="Nilai kuis terakhir"
                        trend={stats.quiz.trend}
                    />
                    <StatCard
                        tone="amber"
                        icon={Award}
                        label="Sertifikat"
                        value={stats.certificates.value.toString()}
                        note={
                            stats.certificates.value > 0
                                ? 'Siap diunduh'
                                : 'Tamatkan satu kursus dulu'
                        }
                        trendLabel="Jumlah sertifikat, 8 minggu terakhir"
                        trend={stats.certificates.trend}
                    />
                </StatRow>

                <QuickLinks items={[...quickLinks]} />

                <WidgetGrid>
                    <Widget
                        title="Lanjut belajar"
                        link={{ label: 'Lihat semua', href: enrollments() }}
                        className="@3xl:row-span-2"
                    >
                        {courses.length === 0 ? (
                            <WidgetEmpty>
                                Kursus yang kamu ikuti muncul di sini beserta
                                progresnya.
                            </WidgetEmpty>
                        ) : (
                            <ul className="grid grid-cols-1 gap-4">
                                {courses.map((course) => (
                                    <li key={course.slug}>
                                        <CourseRow course={course} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Widget>

                    <Widget title="Progres materi">
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
                            <Ring
                                value={stats.lessons.value}
                                max={stats.lessons.total}
                                caption="selesai"
                            />
                            <dl className="grid min-w-32 flex-1 gap-2 text-sm">
                                <Row label="Total materi">
                                    {stats.lessons.total}
                                </Row>
                                <Row label="Selesai">{stats.lessons.value}</Row>
                                <Row label="Belum">{left}</Row>
                            </dl>
                        </div>
                    </Widget>

                    <Widget title="Materi selesai per minggu">
                        <ColumnChart
                            label="Materi selesai per minggu"
                            points={activity}
                        />
                    </Widget>

                    <Widget title="Nilai kuis terakhir">
                        {quizzes.length === 0 ? (
                            <WidgetEmpty>
                                Nilainya muncul setelah kamu mengerjakan kuis.
                            </WidgetEmpty>
                        ) : (
                            <ul className="-mx-2 grid grid-cols-1 gap-1">
                                {quizzes.map((quiz) => (
                                    <li key={quiz.id}>
                                        <Link
                                            href={learn({
                                                course: quiz.course.slug,
                                                lesson: quiz.lesson_id,
                                            })}
                                            className="flex items-center gap-3 rounded-lg p-2 text-sm hover:bg-accent"
                                        >
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground tabular-nums">
                                                {quiz.score}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate font-semibold">
                                                    {quiz.title}
                                                </span>
                                                <span className="block truncate text-xs text-muted-foreground">
                                                    {quiz.course.title}
                                                </span>
                                            </span>
                                            <span
                                                className={cn(
                                                    'shrink-0 text-xs font-semibold',
                                                    quiz.passed
                                                        ? 'text-success'
                                                        : 'text-destructive-foreground',
                                                )}
                                            >
                                                {quiz.passed
                                                    ? 'Lulus'
                                                    : 'Belum lulus'}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Widget>

                    <RecentNotifications />
                </WidgetGrid>
            </DashboardGrid>
        </>
    );
}

function CourseRow({ course }: { course: EnrolledCourse }) {
    return (
        <Link
            href={
                course.locked
                    ? show(course.slug)
                    : learn({ course: course.slug })
            }
            className="group grid grid-cols-[4.75rem_minmax(0,1fr)] items-center gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
            <CourseCover course={course} compact className="rounded-lg" />
            <span className="grid gap-1.5">
                <span className="line-clamp-2 text-sm leading-snug font-semibold group-hover:text-link">
                    {course.title}
                </span>
                <ProgressBar
                    value={course.done_count}
                    max={course.lessons_count}
                />
                <span className="text-xs text-muted-foreground tabular-nums">
                    {course.locked
                        ? 'Terkunci, langganan berakhir'
                        : course.completed
                          ? 'Sudah tamat'
                          : `${course.done_count} dari ${course.lessons_count} materi`}
                </span>
            </span>
        </Link>
    );
}

function Row({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums">{children}</dd>
        </div>
    );
}
