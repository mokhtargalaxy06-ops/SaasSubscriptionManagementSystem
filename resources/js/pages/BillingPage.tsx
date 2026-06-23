import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Button, Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';

type Invoice = { id: string; date: string; total: string; status: string; hosted_invoice_url: string };

export function BillingPage() {
    const { currentTeam } = useAuth();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [portalError, setPortalError] = useState('');
    const [portalLoading, setPortalLoading] = useState(false);

    useEffect(() => {
        if (currentTeam) api.get(`/teams/${currentTeam.id}/billing/invoices`).then(({ data }) => setInvoices(data.invoices));
    }, [currentTeam?.id]);

    const openPortal = async () => {
        if (!currentTeam) return;
        setPortalError('');
        setPortalLoading(true);

        try {
            const { data } = await api.post(`/teams/${currentTeam.id}/billing/portal`, { return_url: `${location.origin}/billing` });
            location.href = data.url;
        } catch (error: any) {
            setPortalError(error.response?.data?.message ?? 'Unable to open the billing portal.');
        } finally {
            setPortalLoading(false);
        }
    };

    return (
        <div className="grid gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-ink">Billing</h1>
                <Button onClick={openPortal} disabled={portalLoading}>
                    <ExternalLink className="h-4 w-4" /> {portalLoading ? 'Opening...' : 'Customer portal'}
                </Button>
            </div>
            {portalError && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{portalError}</div>}
            <Panel>
                <h2 className="text-lg font-semibold">Invoices</h2>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="text-steel"><tr><th className="py-2">Date</th><th>Total</th><th>Status</th><th></th></tr></thead>
                        <tbody>
                            {invoices.map((invoice) => (
                                <tr className="border-t border-slate-200" key={invoice.id}>
                                    <td className="py-3">{invoice.date}</td>
                                    <td>{invoice.total}</td>
                                    <td className="capitalize">{invoice.status}</td>
                                    <td><a className="font-semibold text-mint" href={invoice.hosted_invoice_url}>View</a></td>
                                </tr>
                            ))}
                            {invoices.length === 0 && <tr><td className="py-4 text-steel" colSpan={4}>No invoices yet.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </Panel>
        </div>
    );
}
