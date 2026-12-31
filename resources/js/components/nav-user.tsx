import { usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';

export function NavUser() {
    const { user } = usePage().props.auth;
    const initials = useInitials();

    if (!user) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Menu akun ${user.name}`}
                className="flex items-center gap-3 rounded-lg p-1 text-left text-sm outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 md:pr-2"
                data-test="user-menu-button"
            >
                <Avatar className="size-9">
                    <AvatarImage src={user.avatar ?? undefined} alt="" />
                    <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
                        {initials(user.name)}
                    </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-40 leading-tight md:grid">
                    <span className="truncate font-semibold">{user.name}</span>
                    <span className="text-xs text-muted-foreground">
                        {user.is_admin ? 'Admin' : 'Siswa'}
                    </span>
                </span>
                <ChevronDown className="hidden size-4 text-muted-foreground md:block" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-60" align="end">
                <UserMenuContent user={user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
