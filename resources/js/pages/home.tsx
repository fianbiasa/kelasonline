import { Head, Link } from '@inertiajs/react';
import { CourseGrid } from '@/components/course-card';
import { CourseCover } from '@/components/course-cover';
import { EmptyState } from '@/components/page';
import { Button } from '@/components/ui/button';
import { months, rupiah } from '@/lib/format';
import { index as coursesIndex } from '@/routes/courses';
import { index as plansIndex } from '@/routes/plans';
import type { CourseCardData } from '@/types';

type Props = {
    courses: CourseCardData[];
    cheapestPlan: {
        name: string;
        price: number;
        duration_months: number;
    } | null;
};

const tilts = [
    '-rotate-6 translate-y-6',
    'rotate-3 -translate-y-1',
    '-rotate-2 translate-y-4',
];

export default function Home({ courses, cheapestPlan }: Props) {
    return (
        <>
            <Head title="Belajar sampai bersertifikat" />
            <section className="overflow-hidden border-b bg-secondary/60">
                <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
                    <div>
                        <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance md:text-5xl">
                            Belajar sampai tamat, bukan cuma sampai daftar
                        </h1>
                        <p className="mt-4 max-w-[48ch] text-lg text-muted-foreground">
                            Ikuti materinya sesuai waktumu, uji pemahaman lewat
                            kuis, dan dapatkan sertifikat yang bisa diperiksa
                            keasliannya.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Button size="lg" asChild>
                                <Link href={coursesIndex()} prefetch>
                                    Lihat semua kursus
                                </Link>
                            </Button>
                            {cheapestPlan && (
                                <Button size="lg" variant="outline" asChild>
                                    <Link href={plansIndex()} prefetch>
                                        Langganan mulai{' '}
                                        {rupiah(cheapestPlan.price)}
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>
                    <div
                        aria-hidden="true"
                        className="mx-auto hidden w-full max-w-md grid-cols-1 md:grid"
                    >
                        {courses.slice(0, 3).map((course, index) => (
                            <div
                                key={course.slug}
                                className={`${tilts[index]} ${index > 0 ? '-mt-20' : ''} ${index % 2 ? 'ml-auto' : ''} w-3/4 overflow-hidden rounded-lg shadow-lg`}
                            >
                                <CourseCover course={course} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-6xl px-4 py-12">
                <h2 className="mb-6 text-2xl font-bold tracking-tight">
                    Kursus terbaru
                </h2>
                {courses.length > 0 ? (
                    <CourseGrid courses={courses} />
                ) : (
                    <EmptyState title="Belum ada kursus yang terbit">
                        Kursus pertama akan muncul di sini begitu diterbitkan.
                    </EmptyState>
                )}
            </section>

            {cheapestPlan && (
                <section className="border-t bg-primary text-primary-foreground">
                    <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-10">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight text-balance">
                                Satu langganan untuk banyak kursus
                            </h2>
                            <p className="mt-1 opacity-85">
                                Mulai {rupiah(cheapestPlan.price)} untuk{' '}
                                {months(cheapestPlan.duration_months)}. Tidak
                                diperpanjang otomatis.
                            </p>
                        </div>
                        <Button size="lg" variant="secondary" asChild>
                            <Link href={plansIndex()} prefetch>
                                Bandingkan paket
                            </Link>
                        </Button>
                    </div>
                </section>
            )}
        </>
    );
}
