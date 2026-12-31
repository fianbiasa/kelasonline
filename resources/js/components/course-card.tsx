import { Link } from '@inertiajs/react';
import { CourseCover } from '@/components/course-cover';
import { price } from '@/lib/format';
import { levelLabels } from '@/lib/labels';
import { show } from '@/routes/courses';
import type { CourseCardData } from '@/types';

export function CourseCard({ course }: { course: CourseCardData }) {
    return (
        <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition focus-within:ring-2 focus-within:ring-ring hover:-translate-y-0.5 hover:border-primary hover:shadow-lg hover:shadow-foreground/5 motion-reduce:transform-none">
            <CourseCover course={course} />
            <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="leading-snug font-bold text-balance">
                    <Link
                        href={show(course.slug)}
                        prefetch
                        className="outline-none after:absolute after:inset-0"
                    >
                        {course.title}
                    </Link>
                </h3>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                    {course.summary}
                </p>
                <div className="mt-auto flex items-end justify-between gap-3 pt-2">
                    <span className="text-xs text-muted-foreground">
                        {levelLabels[course.level]}, {course.lessons_count}{' '}
                        materi
                    </span>
                    <span className="text-right font-bold tabular-nums">
                        {price(course.price)}
                    </span>
                </div>
            </div>
        </article>
    );
}

export function CourseGrid({ courses }: { courses: CourseCardData[] }) {
    return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
                <CourseCard key={course.slug} course={course} />
            ))}
        </div>
    );
}
