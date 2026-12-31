import { router } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type QuizData = {
    passing_score: number;
    questions: {
        id: number;
        question: string;
        options: string[];
        given: number | null;
        is_correct: boolean | null;
        explanation: string | null;
        correct_option: number | null;
    }[];
    attempt: { id: number; score: number; passed: boolean } | null;
};

export function Quiz({
    quiz,
    submitUrl,
}: {
    quiz: QuizData;
    submitUrl: string;
}) {
    // Setelah hasil keluar, form muncul lagi hanya kalau siswa memilih mencoba lagi.
    const [retryOf, setRetryOf] = useState<number | null>(null);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [busy, setBusy] = useState(false);

    const { attempt, questions } = quiz;
    const showResult = attempt !== null && retryOf !== attempt.id;
    const unanswered = questions.filter((q) => !(q.id in answers)).length;

    if (questions.length === 0) {
        return (
            <p className="text-muted-foreground">Kuis ini belum punya soal.</p>
        );
    }

    const submit = () =>
        router.post(
            submitUrl,
            { answers },
            {
                onStart: () => setBusy(true),
                onFinish: () => setBusy(false),
                onSuccess: () => {
                    setAnswers({});
                    window.scrollTo({ top: 0 });
                },
            },
        );

    return (
        <div className="grid max-w-[68ch] gap-6">
            {showResult ? (
                <div
                    role="status"
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-5"
                >
                    <div>
                        <p className="text-3xl font-extrabold tabular-nums">
                            Nilai {attempt.score}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {attempt.passed
                                ? 'Kamu lulus. Pembahasannya ada di bawah.'
                                : `Belum lulus. Nilai minimalnya ${quiz.passing_score}. Periksa jawaban yang salah, lalu coba lagi.`}
                        </p>
                    </div>
                    {!attempt.passed && (
                        <Button onClick={() => setRetryOf(attempt.id)}>
                            Coba lagi
                        </Button>
                    )}
                </div>
            ) : (
                <p className="text-muted-foreground">
                    {questions.length} soal, nilai lulus {quiz.passing_score}.
                    Kamu bisa mengulang kalau belum lulus.
                </p>
            )}

            {questions.map((question, number) => (
                <fieldset key={question.id} className="grid gap-2">
                    <legend className="mb-2 font-semibold">
                        {number + 1}. {question.question}
                    </legend>
                    {question.options.map((option, index) => {
                        const given = showResult
                            ? question.given === index
                            : answers[question.id] === index;
                        const right =
                            showResult &&
                            (question.correct_option === index ||
                                (given && question.is_correct === true));
                        const wrong =
                            showResult &&
                            given &&
                            question.is_correct === false;

                        return (
                            <label
                                key={index}
                                className={cn(
                                    'flex items-center gap-3 rounded-md border bg-card px-4 py-3 text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring',
                                    !showResult &&
                                        'cursor-pointer hover:border-primary/50',
                                    given && 'border-primary bg-secondary',
                                    right && 'border-success',
                                    wrong && 'border-destructive',
                                )}
                            >
                                <input
                                    type="radio"
                                    name={`soal-${question.id}`}
                                    checked={given}
                                    disabled={showResult}
                                    onChange={() =>
                                        setAnswers({
                                            ...answers,
                                            [question.id]: index,
                                        })
                                    }
                                    className="size-4 accent-primary"
                                />
                                <span className="flex-1">{option}</span>
                                {right && (
                                    <Check
                                        className="size-4 text-success"
                                        aria-label="Benar"
                                    />
                                )}
                                {wrong && (
                                    <X
                                        className="size-4 text-destructive"
                                        aria-label="Salah"
                                    />
                                )}
                            </label>
                        );
                    })}
                    {showResult && question.explanation && (
                        <p className="text-sm text-muted-foreground">
                            {question.explanation}
                        </p>
                    )}
                </fieldset>
            ))}

            {!showResult && (
                <div className="flex flex-wrap items-center gap-4">
                    <Button
                        size="lg"
                        disabled={busy || unanswered > 0}
                        onClick={submit}
                    >
                        Kirim jawaban
                    </Button>
                    {unanswered > 0 && (
                        <span className="text-sm text-muted-foreground">
                            {unanswered} soal belum dijawab
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
