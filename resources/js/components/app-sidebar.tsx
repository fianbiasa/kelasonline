import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    Award,
    BookOpen,
    Compass,
    CreditCard,
    Folder,
    GraduationCap,
    LayoutGrid,
    NotebookPen,
    ReceiptText,
    Settings,
    ShieldCheck,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { BooksAndCap } from '@/components/illustrations';
import { NavMain } from '@/components/nav-main';
import { Button } from '@/components/ui/button';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
} from '@/components/ui/sidebar';
import { dashboard, home } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as adminCategories } from '@/routes/admin/categories';
import { index as adminCourses } from '@/routes/admin/courses';
import { index as adminOrders } from '@/routes/admin/orders';
import { index as adminPlans } from '@/routes/admin/plans';
import { index as adminSettings } from '@/routes/admin/settings';
import { index as adminUsers } from '@/routes/admin/users';
import { index as certificates } from '@/routes/certificates';
import { index as courses } from '@/routes/courses';
import { index as enrollments } from '@/routes/enrollments';
import { index as orders } from '@/routes/orders';
import { index as plans } from '@/routes/plans';
import type { NavItem } from '@/types';

const studentItems: NavItem[] = [
    { title: 'Dashboard', href: dashboard(), icon: LayoutGrid, exact: true },
    { title: 'Kursusku', href: enrollments(), icon: BookOpen },
    { title: 'Jelajahi kursus', href: courses(), icon: Compass, exact: true },
    { title: 'Sertifikat', href: certificates(), icon: Award },
    { title: 'Pesanan', href: orders(), icon: ReceiptText },
];

const adminItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: adminDashboard(),
        icon: LayoutGrid,
        exact: true,
    },
    { title: 'Kursus', href: adminCourses(), icon: NotebookPen },
    { title: 'Kategori', href: adminCategories(), icon: Folder },
    { title: 'Paket langganan', href: adminPlans(), icon: CreditCard },
    { title: 'Pesanan', href: adminOrders(), icon: ReceiptText },
    { title: 'Siswa', href: adminUsers(), icon: Users },
    { title: 'Pengaturan', href: adminSettings(), icon: Settings },
];

export function AppSidebar() {
    const { url, props } = usePage();
    const isAdminArea = url.startsWith(adminDashboard().url);

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="gap-4 px-3 pt-4 pb-2 group-data-[collapsible=icon]:px-2">
                <Link href={home()} prefetch className="rounded-lg">
                    <AppLogo tile />
                </Link>
                <AreaCard
                    isAdmin={props.auth.user?.is_admin ?? false}
                    isAdminArea={isAdminArea}
                />
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={isAdminArea ? adminItems : studentItems} />
            </SidebarContent>
            <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
                <Promo
                    isAdminArea={isAdminArea}
                    subscribed={props.subscribed}
                />
            </SidebarFooter>
        </Sidebar>
    );
}

/** Menunjukkan sedang di mana. Untuk admin, sekaligus tombol pindah. */
function AreaCard({
    isAdmin,
    isAdminArea,
}: {
    isAdmin: boolean;
    isAdminArea: boolean;
}) {
    const Icon = isAdminArea ? ShieldCheck : GraduationCap;
    const body = (
        <>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/20 group-data-[collapsible=icon]:bg-transparent">
                <Icon className="size-[1.125rem]" />
            </span>
            <span className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                <span className="font-semibold">
                    {isAdminArea ? 'Panel admin' : 'Ruang belajar'}
                </span>
                {isAdmin && (
                    <span className="text-xs opacity-90">
                        {isAdminArea
                            ? 'Pindah ke ruang belajar'
                            : 'Pindah ke panel admin'}
                    </span>
                )}
            </span>
            {isAdmin && (
                <ArrowLeftRight className="size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
            )}
        </>
    );
    const className =
        'flex items-center gap-3 rounded-xl bg-linear-to-br from-[#2b72f6] to-[#0b46c4] p-3 text-sm text-white group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:p-0';

    return isAdmin ? (
        <Link
            href={isAdminArea ? dashboard() : adminDashboard()}
            className={`${className} transition hover:brightness-110`}
        >
            {body}
        </Link>
    ) : (
        <div className={className}>{body}</div>
    );
}

function Promo({
    isAdminArea,
    subscribed,
}: {
    isAdminArea: boolean;
    subscribed: boolean;
}) {
    const [title, text, label, href] = isAdminArea
        ? ([
              'Cek tampilannya',
              'Lihat situsmu seperti pengunjung melihatnya.',
              'Buka beranda',
              home(),
          ] as const)
        : subscribed
          ? ([
                'Langgananmu aktif',
                'Kursus dalam langganan bisa langsung diikuti.',
                'Pilih kursus',
                courses(),
            ] as const)
          : ([
                'Belajar lebih banyak',
                'Satu langganan membuka banyak kursus sekaligus.',
                'Lihat langganan',
                plans(),
            ] as const);

    return (
        <div className="overflow-hidden rounded-xl border bg-linear-to-b from-secondary to-card p-4 text-sm">
            <p className="font-semibold text-foreground">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {text}
            </p>
            <BooksAndCap className="mx-auto mt-2 w-32" />
            <Button size="sm" className="mt-2 w-full" asChild>
                <Link href={href}>{label}</Link>
            </Button>
        </div>
    );
}
