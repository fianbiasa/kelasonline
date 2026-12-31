import type { Auth } from '@/types/auth';
import type { NotificationItem } from '@/types/lms';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            subscribed: boolean;
            notifications: {
                unread: number;
                items: NotificationItem[];
            } | null;
            [key: string]: unknown;
        };
    }
}
