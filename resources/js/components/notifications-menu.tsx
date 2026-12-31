import { router, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { open, read } from '@/routes/notifications';
import type { NotificationItem } from '@/types';

export function NotificationsMenu() {
    const { notifications } = usePage().props;

    if (!notifications) {
        return null;
    }

    const { unread, items } = notifications;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={
                    unread > 0
                        ? `Notifikasi, ${unread} belum dibaca`
                        : 'Notifikasi'
                }
                className="relative flex size-10 items-center justify-center rounded-lg outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <Bell className="size-5" />
                {unread > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#cf2438] px-1 text-[0.625rem] font-bold text-white tabular-nums">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-[min(22rem,calc(100vw-2rem))] p-0"
            >
                <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
                    <span className="font-semibold">Notifikasi</span>
                    {unread > 0 && (
                        <button
                            type="button"
                            className="text-xs font-semibold text-link hover:underline"
                            onClick={() =>
                                router.post(
                                    read().url,
                                    {},
                                    {
                                        preserveScroll: true,
                                        preserveState: true,
                                    },
                                )
                            }
                        >
                            Tandai sudah dibaca
                        </button>
                    )}
                </div>
                {items.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                        Belum ada notifikasi.
                    </p>
                ) : (
                    <div className="max-h-96 overflow-y-auto p-1">
                        {items.map((item) => (
                            <DropdownMenuItem
                                key={item.id}
                                className="cursor-pointer px-3 py-2.5"
                                onSelect={() => openNotification(item)}
                            >
                                <NotificationRow item={item} />
                            </DropdownMenuItem>
                        ))}
                    </div>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function openNotification(item: NotificationItem) {
    router.post(open(item.id).url);
}

export function NotificationRow({ item }: { item: NotificationItem }) {
    return (
        <span className="flex w-full items-start gap-3 text-left text-sm">
            <span
                className={cn(
                    'mt-1.5 size-2 shrink-0 rounded-full',
                    item.read ? 'bg-border' : 'bg-primary',
                )}
            >
                <span className="sr-only">
                    {item.read ? 'Sudah dibaca' : 'Belum dibaca'}
                </span>
            </span>
            <span className="min-w-0 flex-1">
                <span className="block font-semibold">{item.title}</span>
                <span className="block truncate text-muted-foreground">
                    {item.body}
                </span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
                {timeAgo(item.created_at)}
            </span>
        </span>
    );
}
