import AppLogoIcon from '@/components/app-logo-icon';
import { cn } from '@/lib/utils';
import type { CourseLevel } from '@/types';

/** Latar, lalu bulatan hiasannya. */
const covers: Record<CourseLevel, [string, string]> = {
    dasar: ['bg-[#fbc21d] text-[#14213d]', 'bg-[#ffd75e]'],
    menengah: ['bg-[#1f63e9] text-white', 'bg-[#3f7ef5]'],
    lanjutan: ['bg-[#14213d] text-white', 'bg-[#22335a]'],
};

type Props = {
    course: {
        level: CourseLevel;
        category: string | null;
        thumbnail: string | null;
    };
    /** Tanpa tulisan, untuk ukuran kecil. */
    compact?: boolean;
    className?: string;
};

/** Gambar sampul kursus, atau sampul berwarna kalau gambarnya belum ada. */
export function CourseCover({ course, compact = false, className }: Props) {
    if (course.thumbnail) {
        return (
            <img
                src={course.thumbnail}
                alt=""
                className={cn('aspect-video w-full object-cover', className)}
            />
        );
    }

    const [base, circle] = covers[course.level];

    return (
        <span
            aria-hidden="true"
            className={cn(
                'relative block aspect-video w-full overflow-hidden p-[7%]',
                base,
                className,
            )}
        >
            <span
                className={cn(
                    'absolute -right-[14%] -bottom-[38%] aspect-square w-[58%] rounded-full',
                    circle,
                )}
            />
            <AppLogoIcon
                className={cn(
                    'absolute [&_[fill="#fbc21d"]]:fill-white [&_[stroke="#fbc21d"]]:stroke-white',
                    compact
                        ? 'right-[8%] bottom-[8%] w-[46%]'
                        : 'right-[5%] bottom-[7%] w-[34%]',
                    course.level === 'lanjutan' &&
                        'text-[#8fa3d1] [&_[fill="#fbc21d"]]:fill-[#fbc21d]! [&_[stroke="#fbc21d"]]:stroke-[#fbc21d]!',
                    course.level === 'menengah' && 'text-[#0d3fa8]',
                )}
            />
            {!compact && (
                <span className="relative max-w-[70%] text-2xl leading-tight font-bold">
                    {course.category ?? 'Kursus'}
                </span>
            )}
        </span>
    );
}
