import axios from 'axios';

export const api = axios.create({
    baseURL: '/api',
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export type Plan = {
    id: number;
    slug: string;
    name: string;
    monthly_price_cents: number;
    stripe_price_id?: string | null;
    limits: Record<string, number>;
    features: string[];
};

export type Team = {
    id: number;
    name: string;
    slug: string;
    owner_id: number;
    subscription_status: string;
    plan?: Plan | null;
    members?: User[];
    invitations?: TeamInvitation[];
};

export type User = {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string | null;
    teams?: Team[];
};

export type TeamInvitation = {
    id: number;
    email: string;
    role: 'admin' | 'member';
    token: string;
    expires_at: string;
    accepted_at?: string | null;
};

export type UsageSummary = {
    metric: string;
    total: number;
    limit: number | null;
    percent: number | null;
};
