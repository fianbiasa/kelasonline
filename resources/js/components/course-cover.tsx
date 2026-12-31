import { levelLabels } from '@/lib/labels';
import { cn } from '@/lib/utils';
import type { CourseLevel } from '@/types';

const covers: Record<CourseLevel, string> = {
    dasar: 'bg-level-dasar',
    menengah: 'bg-level-menengah',
    lanjutan: 'bg-level-lanjutan',
};

type Props = {
    course: {
        title: string;
        level: CourseLevel;
        category: string | null;
        thumbnail: string | null;
    };
    className?: string;
};

/** Gambar sampul kursus, atau sampul buku tulis berlabel kalau gambarnya belum ada. */
export function CourseCover({ course, className }: Props) {
    if (course.thumbnail) {
        return (
            <img
                src={course.thumbnail}
                alt=""
                className={cn('aspect-video w-full object-cover', className)}
            />
        );
    }

    return (
        <div
            aria-hidden="true"
            className={cn(
                'relative flex aspect-video w-full items-center justify-center pl-[8%]',
                covers[course.level],
                className,
            )}
        >
            <span className="absolute inset-y-0 left-0 w-[8%] bg-black/20" />
            <span className="w-[68%] rounded-sm bg-white px-[5%] py-[4%] text-[#16224a]">
                <span className="line-clamp-2 border-b border-[#16224a]/25 pb-1.5 text-sm leading-snug font-bold">
                    {course.title}
                </span>
                <span className="mt-1.5 flex justify-between gap-2 text-xs">
                    <span className="truncate">
                        {course.category ?? 'Umum'}
                    </span>
                    <span className="shrink-0 font-semibold">
                        {levelLabels[course.level]}
                    </span>
                </span>
            </span>
        </div>
    );
}
