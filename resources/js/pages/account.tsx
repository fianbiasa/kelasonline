import { Head } from '@inertiajs/react';
import AppearanceToggleTab from '@/components/appearance-tabs';
import { Page, Panel } from '@/components/page';
import { Button } from '@/components/ui/button';

type Props = {
    profile: {
        name: string;
        email: string;
        phone: string | null;
        phone_verified: boolean;
    };
    manageUrl: string;
};

export default function Account({ profile, manageUrl }: Props) {
    const phone = !profile.phone
        ? 'Belum diisi'
        : profile.phone_verified
          ? `+${profile.phone}`
          : `+${profile.phone} (belum diverifikasi)`;

    return (
        <>
            <Head title="Akun" />
            <Page title="Akun" className="max-w-3xl">
                <Panel
                    title="Profil"
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <a href={manageUrl}>Ubah di AksesMaster</a>
                        </Button>
                    }
                >
                    <dl className="grid gap-4 p-4 sm:grid-cols-2">
                        <Item label="Nama">{profile.name}</Item>
                        <Item label="Email">{profile.email}</Item>
                        <Item label="WhatsApp">{phone}</Item>
                    </dl>
                    <p className="border-t px-4 py-3 text-sm text-muted-foreground">
                        Pengingat kelas dikirim ke email, dan ke WhatsApp kalau
                        nomormu sudah diverifikasi. Nama di sini dipakai di
                        sertifikat.
                    </p>
                </Panel>
                <Panel title="Tampilan">
                    <div className="p-4">
                        <AppearanceToggleTab />
                    </div>
                </Panel>
            </Page>
        </>
    );
}

function Item({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-semibold break-words">{children}</dd>
        </div>
    );
}
