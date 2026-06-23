import { CheckCircle2, CreditCard, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
    const { currentTeam } = useAuth();
    const plan = currentTeam?.plan;

    return (
        <div className="grid gap-5">
            <div>
                <h1 className="text-2xl font-bold text-ink">Workspace Overview</h1>
                <p className="mt-1 text-steel">Subscription, seats, and usage for the active team.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
                <Panel>
                    <CreditCard className="h-5 w-5 text-mint" />
                    <p className="mt-4 text-sm text-steel">Current plan</p>
                    <h2 className="text-2xl font-bold">{plan?.name ?? 'Free'}</h2>
                    <p className="mt-2 text-sm capitalize text-steel">{currentTeam?.subscription_status}</p>
                </Panel>
                <Panel>
                    <Users className="h-5 w-5 text-coral" />
                    <p className="mt-4 text-sm text-steel">Seats</p>
                    <h2 className="text-2xl font-bold">{currentTeam?.members?.length ?? 1} / {plan?.limits?.seats ?? 2}</h2>
                    <Link className="mt-2 inline-block text-sm font-semibold text-mint" to="/teams">Manage team</Link>
                </Panel>
                <Panel>
                    <CheckCircle2 className="h-5 w-5 text-mint" />
                    <p className="mt-4 text-sm text-steel">Billing health</p>
                    <h2 className="text-2xl font-bold">{currentTeam?.subscription_status === 'past_due' ? 'Action needed' : 'Good'}</h2>
                    <Link className="mt-2 inline-block text-sm font-semibold text-mint" to="/billing">Open billing</Link>
                </Panel>
            </div>
            <Panel>
                <h2 className="text-lg font-semibold">Plan features</h2>
                <div className="mt-4 grid gap-2 md:grid-cols-2">
                    {(plan?.features ?? ['Basic workspace', 'Usage dashboard']).map((feature) => (
                        <div key={feature} className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-mint" />
                            {feature}
                        </div>
                    ))}
                </div>
            </Panel>
        </div>
    );
}
