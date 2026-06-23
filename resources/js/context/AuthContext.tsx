import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { api, Team, User } from '../api/client';

type AuthContextValue = {
    user: User | null;
    teams: Team[];
    currentTeam: Team | null;
    setCurrentTeamId: (id: number) => void;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (input: { name: string; email: string; password: string; password_confirmation: string; workspace_name: string }) => Promise<void>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [teams, setTeams] = useState<Team[]>([]);
    const [currentTeamId, setCurrentTeamIdState] = useState<number | null>(() => {
        const stored = localStorage.getItem('current_team_id');
        return stored ? Number(stored) : null;
    });
    const [loading, setLoading] = useState(true);

    const refresh = async () => {
        if (!localStorage.getItem('auth_token')) {
            setLoading(false);
            return;
        }

        const { data } = await api.get('/auth/me');
        const loadedTeams = data.user.teams ?? [];
        setUser(data.user);
        setTeams(loadedTeams);
        if (!currentTeamId && loadedTeams.length > 0) {
            setCurrentTeamId(loadedTeams[0].id);
        }
        setLoading(false);
    };

    useEffect(() => {
        refresh().catch(() => {
            localStorage.removeItem('auth_token');
            setLoading(false);
        });
    }, []);

    const setCurrentTeamId = (id: number) => {
        localStorage.setItem('current_team_id', String(id));
        setCurrentTeamIdState(id);
    };

    const login = async (email: string, password: string) => {
        const { data } = await api.post('/auth/login', { email, password, device_name: 'web' });
        localStorage.setItem('auth_token', data.token);
        if (data.current_team_id) {
            setCurrentTeamId(data.current_team_id);
        }
        await refresh();
    };

    const register = async (input: { name: string; email: string; password: string; password_confirmation: string; workspace_name: string }) => {
        const { data } = await api.post('/auth/register', { ...input, device_name: 'web' });
        localStorage.setItem('auth_token', data.token);
        setCurrentTeamId(data.current_team_id);
        await refresh();
    };

    const logout = async () => {
        await api.post('/auth/logout').catch(() => undefined);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('current_team_id');
        setUser(null);
        setTeams([]);
        setCurrentTeamIdState(null);
    };

    const currentTeam = useMemo(
        () => teams.find((team) => team.id === currentTeamId) ?? teams[0] ?? null,
        [teams, currentTeamId],
    );

    return (
        <AuthContext.Provider value={{ user, teams, currentTeam, setCurrentTeamId, loading, login, register, logout, refresh }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return context;
}
