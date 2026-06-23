import { clsx } from 'clsx';
import { ReactNode } from 'react';

export function Button({ className, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            className={clsx(
                'inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-steel disabled:cursor-not-allowed disabled:opacity-60',
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
    return <section className={clsx('rounded-md border border-slate-200 bg-white p-5 shadow-sm', className)}>{children}</section>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="grid gap-1.5 text-sm font-medium text-ink">
            <span>{label}</span>
            {children}
        </label>
    );
}

export const inputClass =
    'h-10 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none ring-mint/20 transition focus:border-mint focus:ring-4';
