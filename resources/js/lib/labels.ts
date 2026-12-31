import type { CourseLevel, LessonType, OrderStatus } from '@/types';

export const levelLabels: Record<CourseLevel, string> = {
    dasar: 'Dasar',
    menengah: 'Menengah',
    lanjutan: 'Lanjutan',
};

export const lessonTypeLabels: Record<LessonType, string> = {
    video: 'Video',
    text: 'Bacaan',
    quiz: 'Kuis',
};

export const orderStatusLabels: Record<OrderStatus, string> = {
    pending: 'Menunggu pembayaran',
    paid: 'Lunas',
    expired: 'Kedaluwarsa',
};
