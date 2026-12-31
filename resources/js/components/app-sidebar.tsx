import { Link, usePage } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    ChartNoAxesColumn,
    Compass,
    CreditCard,
    Folder,
    NotebookPen,
    ReceiptText,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard, home } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as adminCategories } from '@/routes/admin/categories';
import { index as adminCourses } from '@/routes/admin/courses';
import { index as adminOrders } from '@/routes/admin/orders';
import { index as adminPlans } from '@/routes/admin/plans';
import { index as adminUsers } from '@/routes/admin/users';
import { index as certificates } from '@/routes/certificates';
import { index as courses } from '@/routes/courses';
import { index as orders } from '@/routes/orders';
import type { NavItem } from '@/types';

const studentItems: NavItem[] = [
    { title: 'Kursusku', href: dashboard(), icon: BookOpen },
    { title: 'Jelajahi kursus', href: courses(), icon: Compass },
    { title: 'Sertifikat', href: certificates(), icon: Award },
    { title: 'Pesanan', href: orders(), icon: ReceiptText },
];

const adminItems: NavItem[] = [
    {
        title: 'Ringkasan',
        href: adminDashboard(),
        icon: ChartNoAxesColumn,
        exact: true,
    },
    { title: 'Kelola kursus', href: adminCourses(), icon: NotebookPen },
    { title: 'Kategori', href: adminCategories(), icon: Folder },
    { title: 'Paket langganan', href: adminPlans(), icon: CreditCard },
    { title: 'Semua pesanan', href: adminOrders(), icon: ReceiptText },
    { title: 'Siswa', href: adminUsers(), icon: Users },
];

export function AppSidebar() {
    const { user } = usePage().props.auth;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={home()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain label="Belajar" items={studentItems} />
                {user?.is_admin && <NavMain label="Admin" items={adminItems} />}
            </SidebarContent>
            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
