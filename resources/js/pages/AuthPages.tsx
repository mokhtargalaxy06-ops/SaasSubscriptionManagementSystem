import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Field, inputClass, Panel } from '../components/ui';

export function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [error, setError] = useState('');

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError('');
        try {
            await login(String(form.get('email')), String(form.get('password')));
            navigate(searchParams.get('redirect') ?? '/');
        } catch {
            setError('Those credentials did not work.');
        }
    };

    return <AuthFrame title="Welcome back" mode="login" error={error} onSubmit={submit} />;
}

export function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError('');
        try {
            await register({
                name: String(form.get('name')),
                email: String(form.get('email')),
                workspace_name: String(form.get('workspace_name')),
                password: String(form.get('password')),
                password_confirmation: String(form.get('password_confirmation')),
            });
            navigate('/');
        } catch {
            setError('Please check the form and try again.');
        }
    };

    return <AuthFrame title="Create your workspace" mode="register" error={error} onSubmit={submit} />;
}

function AuthFrame({ title, mode, error, onSubmit }: { title: string; mode: 'login' | 'register'; error: string; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
    return (
        <main className="grid min-h-screen place-items-center bg-cloud px-4">
            <Panel className="w-full max-w-md">
                <h1 className="text-2xl font-bold text-ink">{title}</h1>
                <form className="mt-6 grid gap-4" onSubmit={onSubmit}>
                    {mode === 'register' && (
                        <>
                            <Field label="Name"><input className={inputClass} name="name" required /></Field>
                            <Field label="Workspace"><input className={inputClass} name="workspace_name" required /></Field>
                        </>
                    )}
                    <Field label="Email"><input className={inputClass} name="email" type="email" required /></Field>
                    <Field label="Password"><input className={inputClass} name="password" type="password" required /></Field>
                    {mode === 'register' && <Field label="Confirm password"><input className={inputClass} name="password_confirmation" type="password" required /></Field>}
                    {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                    <Button type="submit">{mode === 'login' ? 'Log in' : 'Create account'}</Button>
                </form>
                <div className="mt-4 flex justify-between text-sm">
                    {mode === 'login' ? <Link to="/register" className="text-mint">Create account</Link> : <Link to="/login" className="text-mint">Log in</Link>}
                    <Link to="/forgot-password" className="text-steel">Reset password</Link>
                </div>
            </Panel>
        </main>
    );
}

export function ForgotPasswordPage() {
    const [sent, setSent] = useState(false);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ email: form.get('email') }),
        });
        setSent(true);
    };

    return (
        <main className="grid min-h-screen place-items-center bg-cloud px-4">
            <Panel className="w-full max-w-md">
                <h1 className="text-2xl font-bold text-ink">Reset password</h1>
                <form className="mt-6 grid gap-4" onSubmit={submit}>
                    <Field label="Email"><input className={inputClass} name="email" type="email" required /></Field>
                    <Button type="submit">Send reset link</Button>
                </form>
                {sent && <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">If that email exists, a reset link has been sent.</p>}
            </Panel>
        </main>
    );
}
