import { FormEvent, useEffect, useState } from 'react';
import { api, Team } from '../api/client';
import { Button, Field, inputClass, Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export function TeamsPage() {
    const { currentTeam, refresh } = useAuth();
    const [team, setTeam] = useState<Team | null>(null);

    const load = () => {
        if (currentTeam) api.get(`/teams/${currentTeam.id}`).then(({ data }) => setTeam(data.team));
    };

    useEffect(load, [currentTeam?.id]);

    const createTeam = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        await api.post('/teams', { name: form.get('name') });
        event.currentTarget.reset();
        await refresh();
    };

    const invite = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!currentTeam) return;
        const form = new FormData(event.currentTarget);
        await api.post(`/teams/${currentTeam.id}/invitations`, { email: form.get('email'), role: form.get('role') });
        event.currentTarget.reset();
        load();
    };

    return (
        <div className="grid gap-5">
            <h1 className="text-2xl font-bold text-ink">Team Workspace</h1>
            <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
                <Panel>
                    <h2 className="text-lg font-semibold">Members</h2>
                    <div className="mt-4 grid gap-2">
                        {(team?.members ?? []).map((member) => (
                            <div key={member.id} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm">
                                <span>{member.name}<span className="ml-2 text-steel">{member.email}</span></span>
                            </div>
                        ))}
                    </div>
                    <h2 className="mt-6 text-lg font-semibold">Pending invitations</h2>
                    <div className="mt-4 grid gap-2">
                        {(team?.invitations ?? []).filter((invite) => !invite.accepted_at).map((invite) => (
                            <div key={invite.id} className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                                {invite.email} · {invite.role}
                            </div>
                        ))}
                    </div>
                </Panel>
                <div className="grid gap-4">
                    <Panel>
                        <h2 className="text-lg font-semibold">Invite member</h2>
                        <form className="mt-4 grid gap-3" onSubmit={invite}>
                            <Field label="Email"><input className={inputClass} name="email" type="email" required /></Field>
                            <Field label="Role"><select className={inputClass} name="role"><option value="member">Member</option><option value="admin">Admin</option></select></Field>
                            <Button type="submit">Send invite</Button>
                        </form>
                    </Panel>
                    <Panel>
                        <h2 className="text-lg font-semibold">New workspace</h2>
                        <form className="mt-4 grid gap-3" onSubmit={createTeam}>
                            <Field label="Workspace name"><input className={inputClass} name="name" required /></Field>
                            <Button type="submit">Create</Button>
                        </form>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
