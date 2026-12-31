import { Head, Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ArrowRight,
    Award,
    BadgeCheck,
    BellRing,
    BookOpen,
    CalendarCheck,
    ChartNoAxesColumn,
    Check,
    CircleCheckBig,
    CircleHelp,
    KeyRound,
    LayoutGrid,
    PlayCircle,
    Smartphone,
    Sparkles,
    Video,
    Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { CourseGrid } from '@/components/course-card';
import {
    Blob,
    blobPath,
    BooksAndCap,
    Crown,
    Marker,
    PaperPlane,
    Sparks,
    Sun,
} from '@/components/illustrations';
import { EmptyState } from '@/components/page';
import { IconTile } from '@/components/public';
import { Button } from '@/components/ui/button';
import { useInitials } from '@/hooks/use-initials';
import { months, rupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { index as coursesIndex } from '@/routes/courses';
import { index as plansIndex } from '@/routes/plans';
import type { CourseCardData, SitePhoto, Testimonial } from '@/types';

type Props = {
    courses: CourseCardData[];
    cheapestPlan: {
        name: string;
        price: number;
        duration_months: number;
    } | null;
    photos: { hero: SitePhoto; about: SitePhoto };
    testimonials: Testimonial[];
};

const features: [LucideIcon, string, string][] = [
    [PlayCircle, 'Materi video', 'Tonton ulang kapan pun kamu perlu'],
    [CircleHelp, 'Kuis', 'Nilai dan pembahasannya langsung keluar'],
    [Video, 'Kelas live', 'Bertanya langsung ke pengajar'],
    [ChartNoAxesColumn, 'Progres belajar', 'Lihat sudah sejauh mana langkahmu'],
    [BellRing, 'Pengingat', 'Jadwal kelas masuk ke email dan WhatsApp'],
    [Award, 'Sertifikat', 'Terbit otomatis setelah kamu tamat'],
];

const reasons: [LucideIcon, string, string][] = [
    [
        BookOpen,
        'Sekali beli, tetap terbuka',
        'Kursus yang kamu beli bisa dibuka lagi tanpa batas waktu.',
    ],
    [
        Wallet,
        'Bayar pakai QRIS',
        'Pindai dari aplikasi bank atau e-wallet mana pun.',
    ],
    [
        CalendarCheck,
        'Tanpa tagihan mendadak',
        'Langganan tidak diperpanjang otomatis.',
    ],
    [
        BadgeCheck,
        'Sertifikat bisa dicek',
        'Siapa pun bisa memastikan keasliannya lewat kode QR.',
    ],
    [Smartphone, 'Nyaman di HP', 'Lanjutkan belajar dari perangkat apa saja.'],
    [
        KeyRound,
        'Satu akun saja',
        'Masuk dengan akun AksesMaster, tanpa kata sandi baru.',
    ],
];

export default function Home({
    courses,
    cheapestPlan,
    photos,
    testimonials,
}: Props) {
    return (
        <>
            <Head title="Belajar sampai bersertifikat" />
            <Hero photo={photos.hero} courses={courses} />

            <section
                aria-label="Yang kamu dapatkan"
                className="mx-auto w-full max-w-6xl px-4 py-14"
            >
                <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
                    {features.map(([Icon, title, text]) => (
                        <li
                            key={title}
                            className="flex flex-col items-center text-center"
                        >
                            <IconTile>
                                <Icon />
                            </IconTile>
                            <h2 className="mt-4 text-[0.9375rem] font-semibold">
                                {title}
                            </h2>
                            <p className="mt-1.5 text-sm text-balance text-muted-foreground">
                                {text}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mx-auto w-full max-w-6xl px-4 pt-4 pb-16">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                    <h2 className="text-3xl font-bold tracking-tight">
                        Kursus terbaru
                    </h2>
                    {courses.length > 0 && (
                        <Button variant="outline" asChild>
                            <Link href={coursesIndex()} prefetch>
                                Lihat semua <ArrowRight />
                            </Link>
                        </Button>
                    )}
                </div>
                {courses.length > 0 ? (
                    <CourseGrid courses={fullRows(courses)} />
                ) : (
                    <EmptyState title="Belum ada kursus yang terbit">
                        Kursus pertama akan muncul di sini begitu diterbitkan.
                    </EmptyState>
                )}
            </section>

            <About photo={photos.about} />

            <section className="bg-secondary/60">
                <div className="mx-auto grid w-full max-w-6xl gap-x-16 gap-y-10 px-4 py-16 lg:grid-cols-[19rem_minmax(0,1fr)]">
                    <div>
                        <h2 className="text-3xl leading-tight font-bold tracking-tight text-balance">
                            Dibuat supaya kamu betah belajar
                        </h2>
                        <p className="mt-4 text-muted-foreground">
                            Hal kecil yang bikin tenang, dari cara bayar sampai
                            sertifikat di tangan.
                        </p>
                    </div>
                    <ul className="grid gap-x-8 gap-y-9 sm:grid-cols-2 md:grid-cols-3">
                        {reasons.map(([Icon, title, text]) => (
                            <li key={title}>
                                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/35 text-link">
                                    <Icon className="size-5" />
                                </span>
                                <h3 className="mt-3.5 font-semibold">
                                    {title}
                                </h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {text}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {testimonials.length > 0 && <Testimonials items={testimonials} />}

            <section className="mx-auto w-full max-w-6xl px-4 py-14">
                <div className="relative grid items-center gap-x-8 gap-y-5 overflow-hidden rounded-3xl bg-[#fbc21d] px-6 py-8 text-[#14213d] md:grid-cols-[11rem_minmax(0,1fr)_auto] md:px-10">
                    <PaperPlane className="absolute top-3 right-4 w-12 opacity-30" />
                    <BooksAndCap className="mx-auto w-44 md:w-full" />
                    <div className="text-center md:text-left">
                        <h2 className="text-2xl leading-tight font-bold tracking-tight text-balance">
                            {cheapestPlan
                                ? 'Satu langganan untuk banyak kursus'
                                : 'Mulai belajar hari ini'}
                        </h2>
                        <p className="mt-1.5">
                            {cheapestPlan
                                ? `Mulai ${rupiah(cheapestPlan.price)} untuk ${months(cheapestPlan.duration_months)}. Tidak diperpanjang otomatis.`
                                : 'Pilih satu kursus, lalu lanjutkan sesuai waktumu.'}
                        </p>
                    </div>
                    <Button
                        size="lg"
                        className="relative bg-[#14213d] text-white hover:bg-[#22335a]"
                        asChild
                    >
                        <Link
                            href={cheapestPlan ? plansIndex() : coursesIndex()}
                            prefetch
                        >
                            {cheapestPlan ? 'Lihat paket' : 'Pilih kursus'}{' '}
                            <ArrowRight />
                        </Link>
                    </Button>
                </div>
            </section>
        </>
    );
}

/** Hindari satu kartu yang tersisa sendirian di baris terakhir. */
function fullRows(courses: CourseCardData[]): CourseCardData[] {
    return courses.length > 3
        ? courses.slice(0, courses.length - (courses.length % 3))
        : courses;
}

function Hero({
    photo,
    courses,
}: {
    photo: SitePhoto;
    courses: CourseCardData[];
}) {
    return (
        <section className="overflow-hidden bg-muted">
            <div className="mx-auto grid w-full max-w-6xl items-center gap-x-6 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
                <div className="py-12 lg:py-16">
                    <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium">
                        <AppLogoIcon className="size-5" />
                        Belajar daring, lulus bersertifikat
                    </p>
                    <h1 className="mt-6 text-[2.5rem] leading-[1.12] font-bold tracking-tight text-balance sm:text-5xl xl:text-[3.4rem]">
                        Belajar sampai tamat, bukan cuma sampai{' '}
                        <span className="relative isolate inline-block">
                            <Marker className="absolute -inset-x-2 top-[12%] -z-10 h-[88%] w-[calc(100%+1rem)] text-[#fbc21d] dark:text-[#b98500]" />
                            daftar
                        </span>
                    </h1>
                    <p className="mt-5 max-w-[46ch] text-lg text-muted-foreground">
                        Ikuti materinya sesuai waktumu, uji pemahaman lewat
                        kuis, dan dapatkan sertifikat yang bisa diperiksa
                        keasliannya.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Button
                            className="h-12 px-7 text-base shadow-lg shadow-[#fbc21d]/30 has-[>svg]:px-7"
                            asChild
                        >
                            <Link href={coursesIndex()} prefetch>
                                Lihat semua kursus <ArrowRight />
                            </Link>
                        </Button>
                        <Button
                            variant="outline"
                            className="h-12 border-2 border-primary px-7 text-base"
                            asChild
                        >
                            <Link href={plansIndex()} prefetch>
                                Pilih langganan
                            </Link>
                        </Button>
                    </div>
                    <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2.5 text-sm">
                        {[
                            'Waktu belajar bebas',
                            'Bayar pakai QRIS',
                            'Ada kursus gratis',
                        ]
                            .filter(
                                (text) =>
                                    text !== 'Ada kursus gratis' ||
                                    courses.some((c) => c.price === 0),
                            )
                            .map((text) => (
                                <li
                                    key={text}
                                    className="flex items-center gap-2"
                                >
                                    <Check
                                        className="size-4 text-[#d99a00]"
                                        strokeWidth={3}
                                    />
                                    {text}
                                </li>
                            ))}
                    </ul>
                </div>

                <div className="relative mx-auto h-[22rem] w-full max-w-xl self-end sm:h-[28rem] lg:h-[33rem]">
                    <Sparks className="absolute top-[13%] left-[3%] w-9 text-primary" />
                    <Blob className="absolute top-[7%] left-[1%] h-[96%] w-[84%] text-[#fbc21d]" />
                    {photo.transparent ? (
                        <img
                            src={photo.url}
                            alt=""
                            fetchPriority="high"
                            className="absolute bottom-0 left-[2%] h-[95%] w-[62%] object-contain object-bottom"
                        />
                    ) : (
                        <BlobPhoto
                            id="hero"
                            url={photo.url}
                            className="absolute top-[4%] left-[4%] h-[92%] w-[80%]"
                        />
                    )}
                    <StudyPreview courses={courses} />
                </div>
            </div>
        </section>
    );
}

/** Foto biasa dipotong mengikuti bentuk tak beraturan, tanpa mengubah proporsinya. */
function BlobPhoto({
    id,
    url,
    className,
}: {
    id: string;
    url: string;
    className?: string;
}) {
    return (
        <>
            <svg className="absolute size-0" aria-hidden="true">
                <clipPath id={`blob-${id}`} clipPathUnits="objectBoundingBox">
                    <path
                        d={blobPath}
                        transform={`scale(${1 / 440} ${1 / 380})`}
                    />
                </clipPath>
            </svg>
            <img
                src={url}
                alt=""
                className={cn('object-cover', className)}
                style={{ clipPath: `url(#blob-${id})` }}
            />
        </>
    );
}

const previewMenu: [LucideIcon, string][] = [
    [LayoutGrid, 'Dashboard'],
    [BookOpen, 'Kursusku'],
    [Award, 'Sertifikat'],
];

const previewStats: [LucideIcon, string, string, string][] = [
    [BookOpen, 'Kursus', '3', 'bg-tone-blue'],
    [CircleCheckBig, 'Materi selesai', '24', 'bg-tone-green'],
    [CircleHelp, 'Rata-rata kuis', '88', 'bg-tone-violet'],
    [Award, 'Sertifikat', '2', 'bg-tone-amber'],
];

/** Gambaran ruang belajar. Angkanya contoh, jadi disembunyikan dari pembaca layar. */
function StudyPreview({ courses }: { courses: CourseCardData[] }) {
    const progress = [72, 45, 90];

    return (
        <div
            aria-hidden="true"
            className="absolute right-0 bottom-[7%] w-[60%] overflow-hidden rounded-xl border-2 border-[#fbc21d] bg-card text-[0.625rem] shadow-2xl shadow-[#14213d]/20 sm:rounded-2xl sm:text-xs"
        >
            <div className="flex items-center gap-1.5 border-b px-3 py-2 font-semibold">
                <AppLogoIcon className="size-4" /> Ruang belajar
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[7rem_minmax(0,1fr)]">
                <div className="hidden content-start gap-0.5 border-r p-2 sm:grid">
                    {previewMenu.map(([Icon, label], index) => (
                        <span
                            key={label}
                            className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 ${index === 0 ? 'bg-secondary font-semibold' : 'text-muted-foreground'}`}
                        >
                            <Icon className="size-3" /> {label}
                        </span>
                    ))}
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-3 p-3">
                    <div className="grid grid-cols-2 gap-2">
                        {previewStats.map(([Icon, label, value, tone]) => (
                            <span
                                key={label}
                                className="flex min-w-0 items-center gap-2 rounded-lg border p-1.5 sm:p-2"
                            >
                                <span
                                    className={`flex size-5 shrink-0 items-center justify-center rounded-md text-white sm:size-6 ${tone}`}
                                >
                                    <Icon className="size-3" />
                                </span>
                                <span className="min-w-0 leading-tight">
                                    <span className="block truncate text-[0.5625rem] text-muted-foreground">
                                        {label}
                                    </span>
                                    <span className="font-bold">{value}</span>
                                </span>
                            </span>
                        ))}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                        <span className="font-semibold">Lanjut belajar</span>
                        {courses.slice(0, 3).map((course, index) => (
                            <span
                                key={course.slug}
                                className={index === 2 ? 'hidden sm:block' : ''}
                            >
                                <span className="block truncate">
                                    {course.title}
                                </span>
                                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-secondary">
                                    <span
                                        className="block h-full rounded-full bg-[#fbc21d]"
                                        style={{ width: `${progress[index]}%` }}
                                    />
                                </span>
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function About({ photo }: { photo: SitePhoto }) {
    return (
        <section id="tentang" className="scroll-mt-20 overflow-hidden bg-muted">
            <div className="relative mx-auto grid w-full max-w-6xl items-center gap-x-14 gap-y-10 px-4 py-16 lg:grid-cols-2">
                <div className="relative mx-auto aspect-[6/5] w-full max-w-lg">
                    <Crown className="absolute top-0 left-[4%] w-12 -rotate-12 text-primary" />
                    <Blob className="absolute top-[5%] left-0 h-[92%] w-[97%] -rotate-3 text-[#fde08a] dark:text-[#6b5312]" />
                    {photo.transparent ? (
                        <img
                            src={photo.url}
                            alt=""
                            loading="lazy"
                            className="absolute bottom-[4%] left-[4%] h-[90%] w-[80%] object-contain object-bottom"
                        />
                    ) : (
                        <BlobPhoto
                            id="tentang"
                            url={photo.url}
                            className="absolute top-[8%] left-[4%] h-[86%] w-[88%]"
                        />
                    )}
                    <div className="absolute -top-1 right-0 rounded-2xl bg-card px-5 py-3 font-tangan text-2xl leading-[1.05] font-bold shadow-lg shadow-[#14213d]/10 sm:text-3xl">
                        <Sun className="absolute -top-6 -right-2 w-10 text-primary" />
                        Pelan-pelan,
                        <br />
                        yang penting
                        <br />
                        sampai
                        <svg
                            viewBox="0 0 90 10"
                            className="mt-0.5 w-20 text-primary"
                            aria-hidden="true"
                        >
                            <path
                                d="M2 7C24 2 58 1 88 5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>
                </div>
                <div>
                    <h2 className="text-3xl leading-tight font-bold tracking-tight text-balance md:text-4xl">
                        Belajar yang ada ujungnya
                    </h2>
                    <p className="mt-4 max-w-[52ch] text-muted-foreground">
                        Setiap kursus tersusun per bab, dari yang paling dasar
                        sampai selesai. Kamu selalu tahu sedang di mana dan apa
                        langkah berikutnya.
                    </p>
                    <ul className="mt-6 grid gap-3.5">
                        <AboutPoint>
                            Coba sebagian materinya dulu sebelum membeli
                        </AboutPoint>
                        <AboutPoint>
                            Berhenti di tengah pun, lanjut lagi dari materi
                            terakhir
                        </AboutPoint>
                        <AboutPoint>
                            Tamat semua materi, sertifikatnya langsung terbit
                        </AboutPoint>
                    </ul>
                    <Button className="mt-8 h-11 has-[>svg]:px-6" asChild>
                        <Link href={coursesIndex()} prefetch>
                            Cari kursusmu <ArrowRight />
                        </Link>
                    </Button>
                </div>
                <PaperPlane className="absolute right-2 bottom-8 hidden w-28 text-primary xl:block" />
            </div>
        </section>
    );
}

function AboutPoint({ children }: { children: ReactNode }) {
    return (
        <li className="flex items-start gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#fbc21d] text-[#14213d]">
                <Check className="size-3" strokeWidth={3.5} />
            </span>
            {children}
        </li>
    );
}

function Testimonials({ items }: { items: Testimonial[] }) {
    const initials = useInitials();

    return (
        <section className="mx-auto w-full max-w-6xl px-4 pt-16">
            <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight">
                Kata mereka
                <Sparkles className="size-6 text-primary" aria-hidden="true" />
            </h2>
            <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) => (
                    <li key={index}>
                        <figure className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-sm">
                            <blockquote className="flex-1 leading-relaxed">
                                “{item.quote}”
                            </blockquote>
                            <figcaption className="mt-5 flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold"
                                >
                                    {initials(item.name)}
                                </span>
                                <span className="min-w-0">
                                    <span className="block font-semibold">
                                        {item.name}
                                    </span>
                                    <span className="block text-sm text-muted-foreground">
                                        {item.role}
                                    </span>
                                </span>
                            </figcaption>
                        </figure>
                    </li>
                ))}
            </ul>
        </section>
    );
}
