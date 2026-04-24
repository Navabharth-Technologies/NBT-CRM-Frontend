import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, RefreshCw, Eye, Search, FileText, CreditCard } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PaymentPendingLeads = ({ user }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const fetchPaymentPending = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/leads/payment-pending`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Failed to fetch payment pending leads');
            const data = await res.json();
            setLeads(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPaymentPending();
    }, []);

    const filtered = leads.filter(l =>
        l.FullName?.toLowerCase().includes(search.toLowerCase()) ||
        l.CompanyName?.toLowerCase().includes(search.toLowerCase()) ||
        l.ServiceInterested?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Payment Pending Leads" />

            <div style={{ padding: '40px', maxWidth: '100%', boxSizing: 'border-box', overflowY: 'auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ color: '#1e293b', marginBottom: '4px' }}>Payment Pending</h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Leads with quotations sent, waiting for payment/finalization.</p>
                    </div>
                </header>

                <div style={{ position: 'relative', marginBottom: '24px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        className="input-field"
                        style={{ paddingLeft: '44px' }}
                        placeholder="Search..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="glass-card" style={{ padding: '0', overflowX: 'auto' }}>
                    {loading ? (
                        <div style={{ padding: '80px', textAlign: 'center' }}><Loader size={24} className="animate-spin" /></div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: '80px', textAlign: 'center' }}>No leads found</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ padding: '16px 20px', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>S.No</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>Client</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>Total Amount</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>Pending</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>Status</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>Due Date</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((lead, index) => (
                                    <tr key={lead.LeadID} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '16px 20px', color: '#64748b' }}>{index + 1}</td>
                                        <td style={{ padding: '16px 20px', fontWeight: '600' }}>{lead.FullName}</td>
                                        <td style={{ padding: '16px 20px' }}>₹{Number(lead.PaymentTotal || 0).toLocaleString()}</td>
                                        <td style={{ padding: '16px 20px', color: '#ef4444', fontWeight: '700' }}>₹{Number(lead.LatestPendingAmount || 0).toLocaleString()}</td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', background: '#f1f5f9', color: '#64748b' }}>{lead.Status}</span>
                                        </td>
                                        <td style={{ padding: '16px 20px', color: '#64748b', fontWeight: '500' }}>
                                            {lead.Status === 'Due Payment' && lead.DuePaymentDate ? new Date(lead.DuePaymentDate).toLocaleDateString('en-IN') : '—'}
                                        </td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <button onClick={() => navigate(`/leads/manage/${lead.LeadID}`)} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', width: 'auto' }}>Manage</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentPendingLeads;
