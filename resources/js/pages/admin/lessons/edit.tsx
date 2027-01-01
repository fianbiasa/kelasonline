import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { CheckField, Field } from '@/components/field';
import InputError from '@/components/input-error';
import { Page, Panel } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { lessonTypeLabels } from '@/lib/labels';
import { edit as editCourse } from '@/routes/admin/courses';
import { update } from '@/routes/admin/lessons';
import type { LessonType } from '@/types';

type Question = {
    id: number | null;
    question: string;
    options: string[];
    correct_option: number;
    explanation: string | null;
};

type Props = {
    lesson: {
        id: number;
        title: string;
        type: LessonType;
        content: string | null;
        bunny_video_id: string | null;
        duration_minutes: number | null;
        is_preview: boolean;
        passing_score: number;
        questions: Question[];
    };
    course: { title: string; slug: string };
};

export default function AdminLessonEdit({ lesson, course }: Props) {
    const form = useForm({
        title: lesson.title,
        content: lesson.content ?? '',
        bunny_video_id: lesson.bunny_video_id ?? '',
        duration_minutes: lesson.duration_minutes?.toString() ?? '',
        is_preview: lesson.is_preview,
        passing_score: lesson.passing_score.toString(),
        questions: lesson.questions,
    });
    const isQuiz = lesson.type === 'quiz';

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(update(lesson.id).url, {
            preserveScroll: true,
            // Ambil id soal yang baru dibuat, supaya simpan berikutnya memperbarui soal yang sama.
            onSuccess: (page) => {
                const saved = (page.props as unknown as Props).lesson;
                form.setData('questions', saved.questions);
            },
        });
    };

    return (
        <>
            <Head title={`Ubah ${lesson.title}`} />
            <Page
                title={lesson.title}
                description={`${lessonTypeLabels[lesson.type]} di kursus ${course.title}`}
                className="max-w-4xl"
                actions={
                    <Button variant="outline" asChild>
                        <Link href={editCourse(course.slug)}>
                            Kembali ke kursus
                        </Link>
                    </Button>
                }
            >
                <form onSubmit={submit} className="grid gap-6">
                    <Panel>
                        <div className="grid gap-5 p-4">
                            <Field
                                id="title"
                                label="Judul"
                                error={form.errors.title}
                            >
                                <Input
                                    id="title"
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    required
                                />
                            </Field>
                            {lesson.type === 'video' && (
                                <Field
                                    id="video"
                                    label="Video Bunny Stream"
                                    hint="Unggah videonya di dashboard Bunny, lalu tempel Video ID atau linknya di sini."
                                    error={form.errors.bunny_video_id}
                                >
                                    <Input
                                        id="video"
                                        value={form.data.bunny_video_id}
                                        onChange={(e) =>
                                            form.setData(
                                                'bunny_video_id',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            )}
                            <Field
                                id="content"
                                label={
                                    lesson.type === 'text'
                                        ? 'Isi materi'
                                        : 'Keterangan'
                                }
                                hint="Mendukung Markdown: ## judul, **tebal**, - daftar, [teks](link)."
                                error={form.errors.content}
                            >
                                <Textarea
                                    id="content"
                                    value={form.data.content}
                                    onChange={(e) =>
                                        form.setData('content', e.target.value)
                                    }
                                    className={
                                        lesson.type === 'text'
                                            ? 'min-h-96'
                                            : 'min-h-28'
                                    }
                                />
                            </Field>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field
                                    id="duration"
                                    label="Durasi (menit)"
                                    error={form.errors.duration_minutes}
                                >
                                    <Input
                                        id="duration"
                                        type="number"
                                        min={1}
                                        value={form.data.duration_minutes}
                                        onChange={(e) =>
                                            form.setData(
                                                'duration_minutes',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                {isQuiz && (
                                    <Field
                                        id="passing"
                                        label="Nilai lulus (1 sampai 100)"
                                        error={form.errors.passing_score}
                                    >
                                        <Input
                                            id="passing"
                                            type="number"
                                            min={1}
                                            max={100}
                                            value={form.data.passing_score}
                                            onChange={(e) =>
                                                form.setData(
                                                    'passing_score',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </Field>
                                )}
                            </div>
                            {!isQuiz && (
                                <CheckField
                                    id="is_preview"
                                    label="Bisa dicoba gratis"
                                    hint="Siapa pun bisa membuka materi ini dari halaman kursus."
                                    checked={form.data.is_preview}
                                    onChange={(value) =>
                                        form.setData('is_preview', value)
                                    }
                                />
                            )}
                        </div>
                    </Panel>
                    {isQuiz && (
                        <Questions
                            questions={form.data.questions}
                            errors={form.errors as Record<string, string>}
                            onChange={(questions) =>
                                form.setData('questions', questions)
                            }
                        />
                    )}
                    <div>
                        <Button size="lg" disabled={form.processing}>
                            Simpan materi
                        </Button>
                    </div>
                </form>
            </Page>
        </>
    );
}

function Questions({
    questions,
    errors,
    onChange,
}: {
    questions: Question[];
    errors: Record<string, string>;
    onChange: (questions: Question[]) => void;
}) {
    const patch = (index: number, changes: Partial<Question>) =>
        onChange(
            questions.map((question, i) =>
                i === index ? { ...question, ...changes } : question,
            ),
        );

    const removeOption = (index: number, option: number) => {
        const { options, correct_option } = questions[index];
        patch(index, {
            options: options.filter((_, i) => i !== option),
            // Jawaban benar tetap menunjuk pilihan yang sama setelah daftarnya bergeser.
            correct_option:
                correct_option === option
                    ? 0
                    : correct_option - (option < correct_option ? 1 : 0),
        });
    };

    return (
        <Panel title="Soal">
            <div className="grid gap-6 p-4">
                {questions.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        Belum ada soal. Siswa belum bisa menamatkan kursus
                        selama kuis ini kosong.
                    </p>
                )}
                {questions.map((question, index) => (
                    <fieldset
                        key={question.id ?? `baru-${index}`}
                        className="grid gap-4 rounded-md border p-4"
                    >
                        <legend className="px-1 text-sm font-semibold">
                            Soal {index + 1}
                        </legend>
                        <Field
                            id={`q-${index}`}
                            label="Pertanyaan"
                            error={errors[`questions.${index}.question`]}
                        >
                            <Textarea
                                id={`q-${index}`}
                                value={question.question}
                                onChange={(e) =>
                                    patch(index, { question: e.target.value })
                                }
                                className="min-h-16"
                                required
                            />
                        </Field>
                        <div className="grid gap-2">
                            <p className="text-sm font-medium">
                                Pilihan jawaban, tandai yang benar
                            </p>
                            {question.options.map((option, optionIndex) => (
                                <div key={optionIndex}>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name={`benar-${index}`}
                                            checked={
                                                question.correct_option ===
                                                optionIndex
                                            }
                                            onChange={() =>
                                                patch(index, {
                                                    correct_option: optionIndex,
                                                })
                                            }
                                            aria-label={`Pilihan ${optionIndex + 1} benar`}
                                            className="size-4 accent-primary"
                                        />
                                        <Input
                                            value={option}
                                            onChange={(e) =>
                                                patch(index, {
                                                    options:
                                                        question.options.map(
                                                            (value, i) =>
                                                                i ===
                                                                optionIndex
                                                                    ? e.target
                                                                          .value
                                                                    : value,
                                                        ),
                                                })
                                            }
                                            aria-label={`Pilihan ${optionIndex + 1}`}
                                            required
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            disabled={
                                                question.options.length <= 2
                                            }
                                            onClick={() =>
                                                removeOption(index, optionIndex)
                                            }
                                            aria-label={`Hapus pilihan ${optionIndex + 1}`}
                                        >
                                            <Trash2 />
                                        </Button>
                                    </div>
                                    <InputError
                                        message={
                                            errors[
                                                `questions.${index}.options.${optionIndex}`
                                            ]
                                        }
                                    />
                                </div>
                            ))}
                            <InputError
                                message={
                                    errors[`questions.${index}.correct_option`]
                                }
                            />
                        </div>
                        <Field
                            id={`e-${index}`}
                            label="Pembahasan (tampil setelah siswa lulus)"
                        >
                            <Textarea
                                id={`e-${index}`}
                                value={question.explanation ?? ''}
                                onChange={(e) =>
                                    patch(index, {
                                        explanation: e.target.value,
                                    })
                                }
                                className="min-h-16"
                            />
                        </Field>
                        <div className="flex justify-between gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={question.options.length >= 6}
                                onClick={() =>
                                    patch(index, {
                                        options: [...question.options, ''],
                                    })
                                }
                            >
                                <Plus /> Tambah pilihan
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    onChange(
                                        questions.filter((_, i) => i !== index),
                                    )
                                }
                            >
                                Hapus soal
                            </Button>
                        </div>
                    </fieldset>
                ))}
                <div>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                            onChange([
                                ...questions,
                                {
                                    id: null,
                                    question: '',
                                    options: ['', ''],
                                    correct_option: 0,
                                    explanation: null,
                                },
                            ])
                        }
                    >
                        <Plus /> Tambah soal
                    </Button>
                </div>
            </div>
        </Panel>
    );
}
