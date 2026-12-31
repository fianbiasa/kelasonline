import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export function Field({
    id,
    label,
    hint,
    error,
    children,
}: {
    id: string;
    label: string;
    hint?: ReactNode;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className="grid content-start gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

export function CheckField({
    id,
    label,
    hint,
    error,
    checked,
    onChange,
}: {
    id: string;
    label: string;
    hint?: string;
    error?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div className="grid gap-1.5">
            <div className="flex items-start gap-2.5">
                <Checkbox
                    id={id}
                    checked={checked}
                    onCheckedChange={(value) => onChange(value === true)}
                    className="mt-0.5"
                />
                <Label htmlFor={id} className="grid gap-1 leading-snug">
                    {label}
                    {hint && (
                        <span className="text-xs font-normal text-muted-foreground">
                            {hint}
                        </span>
                    )}
                </Label>
            </div>
            <InputError message={error} />
        </div>
    );
}
