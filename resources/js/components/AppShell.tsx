import { BarChart3, CreditCard, Gauge, LogOut, Users } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

const nav = [
    { to: '/', label: 'Dashboard', icon: Gauge },
    { to: '/pricing', label: 'Pricing', icon: CreditCard },
    { to: '/billing', label: 'Billing', icon: BarChart3 },
    { to: '/usage', label: 'Usage', icon: BarChart3 },
    { to: '/teams', label: 'Team', icon: Users },
];

export function AppShell() {
    const { user, teams, currentTeam, setCurrentTeamId, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-cloud">
            <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block">
                <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-wide text-mint">SaaS Billing</p>
                    <h1 className="mt-1 text-xl font-bold text-ink">Subscription Manager</h1>
                </div>
                <nav className="grid gap-1">
                    {nav.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium ${isActive ? 'bg-ink text-white' : 'text-steel hover:bg-slate-100'}`
                            }
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            <main className="lg:pl-64">
                <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-sm text-steel">{user?.email}</p>
                            <h2 className="text-lg font-semibold text-ink">{currentTeam?.name ?? 'No workspace'}</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            <select
                                className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm"
                                value={currentTeam?.id ?? ''}
                                onChange={(event) => setCurrentTeamId(Number(event.target.value))}
                            >
                                {teams.map((team) => (
                                    <option key={team.id} value={team.id}>
                                        {team.name}
                                    </option>
                                ))}
                            </select>
                            <Button
                                className="bg-white text-ink ring-1 ring-slate-300 hover:bg-slate-100"
                                onClick={() => logout().then(() => navigate('/login'))}
                                title="Log out"
                            >
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                    <nav className="mt-3 flex gap-1 overflow-x-auto lg:hidden">
                        {nav.map(({ to, label }) => (
                            <NavLink key={to} to={to} className={({ isActive }) => `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-ink text-white' : 'text-steel'}`}>
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                </header>
                <div className="px-4 py-6 lg:px-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
