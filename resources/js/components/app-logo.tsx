import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { cn } from '@/lib/utils';

/** `tile` memberi kotak biru di belakang ikon, dipakai di ruang belajar dan admin. */
export default function AppLogo({ tile = false }: { tile?: boolean }) {
    return (
        <span className="flex min-w-0 items-center gap-2.5">
            <span
                className={cn(
                    'flex size-10 shrink-0 items-center justify-center',
                    tile &&
                        'rounded-xl bg-[#1258e6] text-white group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:rounded-lg',
                )}
            >
                <AppLogoIcon className={tile ? 'size-7' : 'size-10'} />
            </span>
            <span className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-lg font-bold tracking-tight">
                    {usePage().props.name}
                </span>
                <span className="truncate text-[0.6875rem] opacity-75">
                    Belajar sampai bersertifikat
                </span>
            </span>
        </span>
    );
}
