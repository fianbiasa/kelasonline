import { Head, Link } from '@inertiajs/react';
import { EmptyState, Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { dashboard } from '@/routes';
import { download, verify } from '@/routes/certificates';
import type { Certificate } from '@/types';

export default function CertificatesIndex({
    certificates,
}: {
    certificates: Certificate[];
}) {
    return (
        <>
            <Head title="Sertifikat" />
            <Page title="Sertifikat">
                {certificates.length === 0 ? (
                    <EmptyState
                        title="Belum ada sertifikat"
                        action={
                            <Button variant="outline" asChild>
                                <Link href={dashboard()}>Lanjut belajar</Link>
                            </Button>
                        }
                    >
                        Sertifikat terbit otomatis setelah semua materi dan kuis
                        di sebuah kursus selesai.
                    </EmptyState>
                ) : (
                    <ul className="divide-y rounded-lg border bg-card">
                        {certificates.map((certificate) => (
                            <li
                                key={certificate.code}
                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-4"
                            >
                                <div>
                                    <p className="font-semibold">
                                        {certificate.course_title}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Terbit{' '}
                                        {formatDate(certificate.issued_at)}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={verify(certificate.code)}>
                                            Halaman publik
                                        </Link>
                                    </Button>
                                    <Button size="sm" asChild>
                                        <a
                                            href={
                                                download(certificate.code).url
                                            }
                                        >
                                            Unduh PDF
                                        </a>
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Page>
        </>
    );
}
