import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { Button, Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export function AcceptInvitePage() {
    const { token } = useParams();
    const { refresh } = useAuth();
    const navigate = useNavigate();
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const accept = async () => {
        if (!token) return;

        setLoading(true);
        setMessage('');

        try {
            const { data } = await api.post(`/team-invitations/${token}/accept`);
            localStorage.setItem('current_team_id', String(data.team.id));
            await refresh();
            navigate('/teams');
        } catch (error: any) {
            setMessage(error.response?.data?.message ?? 'This invitation could not be accepted.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="grid min-h-[70vh] place-items-center">
            <Panel className="w-full max-w-md">
                <h1 className="text-2xl font-bold text-ink">Accept invitation</h1>
                <p className="mt-2 text-sm text-steel">Join the workspace using the email address that received the invite.</p>
                {message && <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}
                <Button className="mt-6 w-full" onClick={accept} disabled={loading}>
                    {loading ? 'Accepting...' : 'Accept invite'}
                </Button>
            </Panel>
        </main>
    );
}
