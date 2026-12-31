import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { home, login } from '@/routes';

export default function LoginFailed({ message }: { message: string }) {
    return (
        <>
            <Head title="Belum bisa masuk" />
            <div className="mx-auto w-full max-w-xl px-4 py-20">
                <h1 className="text-2xl font-bold tracking-tight">
                    Belum bisa masuk
                </h1>
                <p className="mt-2 text-muted-foreground">{message}</p>
                <div className="mt-6 flex gap-3">
                    <Button asChild>
                        <a href={login().url}>Coba masuk lagi</a>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={home()}>Ke beranda</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
