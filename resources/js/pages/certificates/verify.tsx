import { Head } from '@inertiajs/react';
import { BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { download } from '@/routes/certificates';
import type { Certificate } from '@/types';

export default function CertificateVerify({
    certificate,
    canDownload,
}: {
    certificate: Certificate;
    canDownload: boolean;
}) {
    return (
        <>
            <Head title={`Sertifikat ${certificate.recipient_name}`} />
            <div className="bg-muted px-4 py-14">
                <div className="mx-auto w-full max-w-2xl rounded-3xl border bg-card p-7 shadow-xl shadow-[#14213d]/5 sm:p-10">
                    <p className="flex items-center gap-2 font-semibold text-success">
                        <BadgeCheck className="size-5" /> Sertifikat ini asli
                    </p>
                    <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance">
                        {certificate.recipient_name}
                    </h1>
                    <p className="mt-2 text-lg text-muted-foreground">
                        menyelesaikan kursus{' '}
                        <strong className="text-foreground">
                            {certificate.course_title}
                        </strong>
                    </p>
                    <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4 border-t pt-6 text-sm">
                        <div>
                            <dt className="text-muted-foreground">
                                Tanggal terbit
                            </dt>
                            <dd className="font-semibold">
                                {formatDate(certificate.issued_at)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Nomor sertifikat
                            </dt>
                            <dd className="font-semibold">
                                {certificate.code}
                            </dd>
                        </div>
                    </dl>
                    {canDownload && (
                        <Button className="mt-8" asChild>
                            <a href={download(certificate.code).url}>
                                Unduh PDF
                            </a>
                        </Button>
                    )}
                </div>
            </div>
        </>
    );
}
