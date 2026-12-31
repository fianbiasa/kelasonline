import { Head, Link } from '@inertiajs/react';
import {
    Banknote,
    CreditCard,
    Folder,
    Image,
    NotebookPen,
    ReceiptText,
    Settings,
    UserPlus,
    Users,
} from 'lucide-react';
import type { Point } from '@/components/charts';
import { ColumnChart, Ring } from '@/components/charts';
import { CourseCover } from '@/components/course-cover';
import {
    DashboardGrid,
    GreetingBanner,
    QuickLinks,
    Reminders,
    SideCard,
    StatCard,
    StatRow,
    Widget,
    WidgetEmpty,
    WidgetGrid,
} from '@/components/dashboard';
import { Schedule } from '@/components/schedule';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { compactRupiah, formatShortDate, rupiah } from '@/lib/format';
import { index as categories } from '@/routes/admin/categories';
import { edit, index as courses } from '@/routes/admin/courses';
import { index as orders } from '@/routes/admin/orders';
import { index as plans } from '@/routes/admin/plans';
import { index as settings } from '@/routes/admin/settings';
import { index as users } from '@/routes/admin/users';
import type {
    CourseCardData,
    Reminder,
    ScheduleItem,
    SitePhoto,
} from '@/types';

type Stat = { value: number; trend: Point[] };

type Props = {
    photo: SitePhoto;
    stats: {
        revenue: Stat;
        orders: Stat;
        signups: Stat & { total: number };
        subscribers: Stat;
    };
    pendingOrders: number;
    monthlyRevenue: Point[];
    orderStatus: { paid: number; pending: number; expired: number };
    recentOrders: {
        code: string;
        user: string;
        item_name: string;
        total: number;
        paid_at: string;
    }[];
    popularCourses: (CourseCardData & { enrollments_count: number })[];
    latestUsers: {
        id: number;
        name: string;
        avatar: string | null;
        joined_at: string;
    }[];
    sessions: ScheduleItem[];
    reminders: Reminder[];
};

const quickLinks = [
    { title: 'Kursus', href: courses(), icon: NotebookPen, tone: 'blue' },
    { title: 'Kategori', href: categories(), icon: Folder, tone: 'violet' },
    { title: 'Paket', href: plans(), icon: CreditCard, tone: 'green' },
    { title: 'Pesanan', href: orders(), icon: ReceiptText, tone: 'amber' },
    { title: 'Siswa', href: users(), icon: Users, tone: 'blue' },
    { title: 'Pengaturan', href: settings(), icon: Settings, tone: 'violet' },
] as const;

export default function AdminDashboard({
    photo,
    stats,
    pendingOrders,
    monthlyRevenue,
    orderStatus,
    recentOrders,
    popularCourses,
    latestUsers,
    sessions,
    reminders,
}: Props) {
    const initials = useInitials();
    const allOrders =
        orderStatus.paid + orderStatus.pending + orderStatus.expired;

    return (
        <>
            <Head title="Dashboard admin" />
            <DashboardGrid
                title="Dashboard admin"
                aside={
                    <>
                        <Schedule
                            sessions={sessions}
                            empty="Belum ada kelas live terjadwal. Tambahkan dari halaman kursus."
                        />
                        <Reminders
                            items={reminders}
                            empty="Semua beres. Tidak ada yang perlu ditindaklanjuti."
                        />
                    </>
                }
            >
                <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-[minmax(0,1fr)_15rem]">
                    <GreetingBanner
                        photo={photo}
                        lead="Ini kabar KelasOnline 30 hari terakhir."
                        action={{ label: 'Kelola kursus', href: courses() }}
                    >
                        Ada{' '}
                        <strong className="text-link">
                            {stats.signups.value} siswa baru
                        </strong>{' '}
                        dan {pendingOrders} pesanan menunggu dibayar.
                    </GreetingBanner>
                    <div className="grid gap-5 @md:grid-cols-2 @2xl:grid-cols-1">
                        <SideCard
                            tone="blue"
                            icon={NotebookPen}
                            title="Kursus baru"
                            action={{ label: 'Buat kursus', href: courses() }}
                        >
                            Susun bab, video, bacaan, dan kuisnya.
                        </SideCard>
                        <SideCard
                            tone="violet"
                            icon={Image}
                            title="Tampilan situs"
                            action={{ label: 'Ganti foto', href: settings() }}
                        >
                            Pasang fotomu sendiri dan testimoni siswa.
                        </SideCard>
                    </div>
                </div>

                <StatRow>
                    <StatCard
                        tone="blue"
                        icon={Banknote}
                        label="Pendapatan"
                        value={(stats.revenue.value < 1_000_000
                            ? rupiah
                            : compactRupiah)(stats.revenue.value)}
                        note="30 hari terakhir"
                        trendLabel="Pendapatan per hari, 30 hari terakhir"
                        trend={stats.revenue.trend}
                        format={rupiah}
                    />
                    <StatCard
                        tone="green"
                        icon={ReceiptText}
                        label="Pesanan lunas"
                        value={stats.orders.value.toString()}
                        note="30 hari terakhir"
                        trendLabel="Pesanan lunas per hari, 30 hari terakhir"
                        trend={stats.orders.trend}
                    />
                    <StatCard
                        tone="violet"
                        icon={UserPlus}
                        label="Siswa baru"
                        value={stats.signups.value.toString()}
                        note={`Total ${stats.signups.total} akun`}
                        trendLabel="Siswa baru per hari, 30 hari terakhir"
                        trend={stats.signups.trend}
                    />
                    <StatCard
                        tone="amber"
                        icon={CreditCard}
                        label="Pelanggan aktif"
                        value={stats.subscribers.value.toString()}
                        note="Langganan berjalan"
                        trendLabel="Pelanggan aktif, 8 minggu terakhir"
                        trend={stats.subscribers.trend}
                    />
                </StatRow>

                <QuickLinks items={[...quickLinks]} />

                <WidgetGrid>
                    <Widget
                        title="Pembayaran"
                        link={{ label: 'Lihat semua', href: orders() }}
                    >
                        {recentOrders.length === 0 ? (
                            <WidgetEmpty>Belum ada pembayaran.</WidgetEmpty>
                        ) : (
                            <ul className="grid grid-cols-1 gap-3.5">
                                {recentOrders.map((order) => {
                                    const [day, month] = formatShortDate(
                                        order.paid_at,
                                    ).split(' ');

                                    return (
                                        <li
                                            key={order.code}
                                            className="flex items-center gap-3 text-sm"
                                        >
                                            <span className="grid w-11 shrink-0 rounded-lg bg-secondary py-1.5 text-center text-secondary-foreground">
                                                <span className="text-[0.6875rem] leading-tight">
                                                    {month}
                                                </span>
                                                <span className="leading-tight font-bold">
                                                    {day}
                                                </span>
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate font-semibold">
                                                    {order.item_name}
                                                </span>
                                                <span className="flex justify-between gap-3">
                                                    <span className="truncate text-muted-foreground">
                                                        {order.user}
                                                    </span>
                                                    <span className="shrink-0 font-semibold tabular-nums">
                                                        {rupiah(order.total)}
                                                    </span>
                                                </span>
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </Widget>

                    <Widget title="Pesanan 30 hari">
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
                            <Ring
                                value={orderStatus.paid}
                                max={allOrders}
                                caption="lunas"
                            />
                            <dl className="grid min-w-36 flex-1 gap-2 text-sm">
                                <Row label="Semua pesanan">{allOrders}</Row>
                                <Row label="Lunas">{orderStatus.paid}</Row>
                                <Row label="Menunggu">
                                    {orderStatus.pending}
                                </Row>
                                <Row label="Kedaluwarsa">
                                    {orderStatus.expired}
                                </Row>
                            </dl>
                        </div>
                    </Widget>

                    <Widget title="Pendapatan per bulan">
                        <ColumnChart
                            label="Pendapatan per bulan"
                            points={monthlyRevenue}
                            format={rupiah}
                            axisFormat={compactRupiah}
                        />
                    </Widget>

                    <Widget
                        title="Kursus paling diikuti"
                        link={{ label: 'Lihat semua', href: courses() }}
                        className="@xl:col-span-2"
                    >
                        {popularCourses.length === 0 ? (
                            <WidgetEmpty>
                                Belum ada kursus yang terbit.
                            </WidgetEmpty>
                        ) : (
                            <ul className="grid grid-cols-1 gap-4 @xl:grid-cols-2">
                                {popularCourses.map((course) => (
                                    <li key={course.slug}>
                                        <Link
                                            href={edit(course.slug)}
                                            className="group grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 text-sm"
                                        >
                                            <CourseCover
                                                course={course}
                                                compact
                                                className="rounded-lg"
                                            />
                                            <span>
                                                <span className="line-clamp-2 leading-snug font-semibold group-hover:text-link">
                                                    {course.title}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-muted-foreground">
                                                    {course.enrollments_count}{' '}
                                                    siswa
                                                </span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Widget>

                    <Widget
                        title="Siswa terbaru"
                        link={{ label: 'Lihat semua', href: users() }}
                    >
                        <ul className="grid grid-cols-1 gap-3.5">
                            {latestUsers.map((user) => (
                                <li
                                    key={user.id}
                                    className="flex items-center gap-3 text-sm"
                                >
                                    <Avatar className="size-9">
                                        <AvatarImage
                                            src={user.avatar ?? undefined}
                                            alt=""
                                        />
                                        <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                                            {initials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="min-w-0 flex-1 truncate font-semibold">
                                        {user.name}
                                    </span>
                                    <span className="shrink-0 text-xs text-muted-foreground">
                                        {formatShortDate(user.joined_at)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </Widget>
                </WidgetGrid>
            </DashboardGrid>
        </>
    );
}

function Row({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums">{children}</dd>
        </div>
    );
}
