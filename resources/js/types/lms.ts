export type CourseLevel = 'dasar' | 'menengah' | 'lanjutan';
export type LessonType = 'video' | 'text' | 'quiz';
export type OrderStatus = 'pending' | 'paid' | 'expired';

export type CourseCardData = {
    title: string;
    slug: string;
    summary: string | null;
    thumbnail: string | null;
    level: CourseLevel;
    category: string | null;
    price: number;
    in_subscription: boolean;
    lessons_count: number;
};

export type LiveSession = {
    id: number;
    title: string;
    description: string | null;
    starts_at: string;
    ends_at: string;
};

export type Order = {
    code: string;
    item_name: string;
    amount: number;
    total: number;
    status: OrderStatus;
    expires_at: string | null;
    paid_at: string | null;
    created_at: string;
};

export type Certificate = {
    code: string;
    recipient_name: string;
    course_title: string;
    issued_at: string;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export type NotificationItem = {
    id: string;
    title: string;
    body: string;
    read: boolean;
    created_at: string;
};

export type EnrolledCourse = CourseCardData & {
    done_count: number;
    completed: boolean;
    locked: boolean;
};

/** Foto situs dari Admin > Pengaturan. */
export type SitePhoto = {
    url: string;
    transparent: boolean;
    custom: boolean;
};

export type ScheduleItem = LiveSession & { course: string; url: string };

export type Reminder = {
    type: 'live' | 'payment' | 'subscription' | 'course' | 'settings';
    title: string;
    body: string;
    url: string;
};

export type Testimonial = {
    name: string;
    role: string | null;
    quote: string;
};
