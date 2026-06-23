import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, Plan } from '../api/client';
import { Button, Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export function PricingPage() {
    const { currentTeam } = useAuth();
    const [plans, setPlans] = useState<Plan[]>([]);

    useEffect(() => {
        api.get('/plans').then(({ data }) => setPlans(data.plans));
    }, []);

    const checkout = async (plan: Plan) => {
        if (!currentTeam) return;
        const endpoint = plan.stripe_price_id ? 'checkout' : 'change-plan';
        const payload = plan.stripe_price_id
            ? { plan_id: plan.id, success_url: `${location.origin}/billing?checkout=success`, cancel_url: `${location.origin}/pricing?checkout=cancelled` }
            : { plan_id: plan.id };
        const { data } = await api.post(`/teams/${currentTeam.id}/billing/${endpoint}`, payload);
        if (data.url) location.href = data.url;
        else location.reload();
    };

    return (
        <div className="grid gap-5">
            <h1 className="text-2xl font-bold text-ink">Plans</h1>
            <div className="grid gap-4 lg:grid-cols-4">
                {plans.map((plan) => (
                    <Panel key={plan.id} className={plan.slug === 'pro' ? 'border-mint ring-2 ring-mint/20' : ''}>
                        <h2 className="text-xl font-bold">{plan.name}</h2>
                        <p className="mt-2 text-3xl font-bold">${(plan.monthly_price_cents / 100).toFixed(0)}<span className="text-sm font-medium text-steel">/mo</span></p>
                        <ul className="mt-5 grid gap-2 text-sm">
                            {plan.features.map((feature) => (
                                <li className="flex items-center gap-2" key={feature}><Check className="h-4 w-4 text-mint" />{feature}</li>
                            ))}
                        </ul>
                        <Button className="mt-6 w-full" onClick={() => checkout(plan)} disabled={currentTeam?.plan?.id === plan.id}>
                            {currentTeam?.plan?.id === plan.id ? 'Current plan' : 'Select plan'}
                        </Button>
                    </Panel>
                ))}
            </div>
        </div>
    );
}
