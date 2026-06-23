import { FormEvent, useEffect, useState } from 'react';
import { api, UsageSummary } from '../api/client';
import { Button, Field, inputClass, Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export function UsagePage() {
    const { currentTeam } = useAuth();
    const [usage, setUsage] = useState<UsageSummary[]>([]);

    const load = () => {
        if (currentTeam) api.get(`/teams/${currentTeam.id}/usage`).then(({ data }) => setUsage(data.usage));
    };

    useEffect(load, [currentTeam?.id]);

    const record = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!currentTeam) return;
        const form = new FormData(event.currentTarget);
        await api.post(`/teams/${currentTeam.id}/usage`, { metric: form.get('metric'), quantity: Number(form.get('quantity')) });
        event.currentTarget.reset();
        load();
    };

    return (
        <div className="grid gap-5">
            <h1 className="text-2xl font-bold text-ink">Usage</h1>
            <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
                <Panel>
                    <h2 className="text-lg font-semibold">Current month</h2>
                    <div className="mt-5 grid gap-4">
                        {usage.map((item) => (
                            <div key={item.metric}>
                                <div className="flex justify-between text-sm"><span className="font-medium">{item.metric}</span><span>{item.total}{item.limit ? ` / ${item.limit}` : ''}</span></div>
                                <div className="mt-2 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-mint" style={{ width: `${item.percent ?? 12}%` }} /></div>
                            </div>
                        ))}
                        {usage.length === 0 && <p className="text-sm text-steel">No usage recorded yet.</p>}
                    </div>
                </Panel>
                <Panel>
                    <h2 className="text-lg font-semibold">Record usage</h2>
                    <form className="mt-4 grid gap-3" onSubmit={record}>
                        <Field label="Metric"><select className={inputClass} name="metric"><option value="api_calls">API calls</option><option value="storage_mb">Storage MB</option></select></Field>
                        <Field label="Quantity"><input className={inputClass} name="quantity" type="number" min="1" defaultValue="100" /></Field>
                        <Button type="submit">Record</Button>
                    </form>
                </Panel>
            </div>
        </div>
    );
}
