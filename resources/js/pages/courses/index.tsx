import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { CourseGrid } from '@/components/course-card';
import { EmptyState, Pagination } from '@/components/page';
import { PublicBand } from '@/components/public';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { levelLabels } from '@/lib/labels';
import { index } from '@/routes/courses';
import type { CourseCardData, Paginated } from '@/types';

type Filters = { q: string; kategori: string; level: string };

type Props = {
    courses: Paginated<CourseCardData>;
    filters: Filters;
    categories: { name: string; slug: string }[];
};

export default function CoursesIndex({ courses, filters, categories }: Props) {
    const apply = (changes: Partial<Filters>) => {
        const query = Object.fromEntries(
            Object.entries({ ...filters, ...changes }).filter(([, v]) => v),
        );
        router.get(index({ query }).url, {}, { preserveState: true });
    };

    const search = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const q = new FormData(event.currentTarget).get('q');
        apply({ q: typeof q === 'string' ? q.trim() : '' });
    };

    return (
        <>
            <Head title="Kursus" />
            <PublicBand
                title="Mau belajar apa?"
                description="Pilih topiknya, lihat isinya, lalu mulai dari materi pertama."
            >
                <div className="mt-7 flex max-w-4xl flex-wrap gap-3 [&_input,&_select]:h-11 [&_input,&_select]:rounded-full [&_input,&_select]:bg-card [&_input,&_select]:px-5">
                    <form
                        onSubmit={search}
                        role="search"
                        className="flex min-w-60 flex-1 gap-2"
                    >
                        <Input
                            name="q"
                            type="search"
                            defaultValue={filters.q}
                            placeholder="Cari judul atau topik"
                            aria-label="Cari kursus"
                        />
                        <Button
                            type="submit"
                            size="icon"
                            className="size-11 shrink-0"
                            aria-label="Cari"
                        >
                            <Search />
                        </Button>
                    </form>
                    <NativeSelect
                        aria-label="Kategori"
                        className="w-auto"
                        value={filters.kategori}
                        onChange={(e) => apply({ kategori: e.target.value })}
                    >
                        <option value="">Semua kategori</option>
                        {categories.map((category) => (
                            <option key={category.slug} value={category.slug}>
                                {category.name}
                            </option>
                        ))}
                    </NativeSelect>
                    <NativeSelect
                        aria-label="Tingkat"
                        className="w-auto"
                        value={filters.level}
                        onChange={(e) => apply({ level: e.target.value })}
                    >
                        <option value="">Semua tingkat</option>
                        {Object.entries(levelLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </NativeSelect>
                </div>
            </PublicBand>
            <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12">
                {courses.data.length > 0 ? (
                    <CourseGrid courses={courses.data} />
                ) : (
                    <EmptyState
                        title="Tidak ada kursus yang cocok"
                        action={
                            <Button
                                variant="outline"
                                onClick={() => router.get(index().url)}
                            >
                                Hapus pencarian
                            </Button>
                        }
                    >
                        Coba kata kunci lain, atau pilih semua kategori dan
                        tingkat.
                    </EmptyState>
                )}
                <Pagination page={courses} />
            </div>
        </>
    );
}
