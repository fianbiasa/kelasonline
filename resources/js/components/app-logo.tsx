import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <span className="flex items-center gap-2">
            <AppLogoIcon className="size-7 shrink-0" />
            <span className="truncate text-base font-bold tracking-tight">
                {usePage().props.name}
            </span>
        </span>
    );
}
