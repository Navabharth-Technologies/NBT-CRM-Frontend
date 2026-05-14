import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, RefreshCw, Eye, Search, FileText, CreditCard } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import { stripEmojis } from '../utils/stringUtils';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const PaymentPendingLeads = ({ user }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('Due Payments'); // 'Paid' or 'Due Payments'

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

    const filtered = leads.filter(l => {
        const matchesSearch = l.FullName?.toLowerCase().includes(search.toLowerCase()) ||
            l.CompanyName?.toLowerCase().includes(search.toLowerCase()) ||
            l.ServiceInterested?.toLowerCase().includes(search.toLowerCase());

        // Filter by tab
        let matchesTab = true;
        if (activeTab === 'Paid') {
            matchesTab = l.Status === 'Paid';
        } else if (activeTab === 'Quoted') {
            matchesTab = l.Status === 'Quotation';
        } else if (activeTab === 'Due Payments') {
            matchesTab = l.Status !== 'Paid';
        } else if (activeTab === 'All') {
            matchesTab = true;
        }

        return matchesSearch && matchesTab;
    });

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Payments" />

            <div style={{ padding: '40px', maxWidth: '100%', boxSizing: 'border-box', overflowY: 'auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ color: '#1e293b', marginBottom: '4px' }}>Payments</h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Review and manage client payments and outstanding balances.</p>
                    </div>
                </header>

                <div style={{ position: 'relative', marginBottom: '24px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        className="input-field"
                        style={{ paddingLeft: '44px' }}
                        placeholder="Search by client or company..."
                        value={search}
                        onChange={e => setSearch(stripEmojis(e.target.value))}
                    />
                </div>

                <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', background: '#f1f5f9', padding: '6px', borderRadius: '14px', width: 'fit-content' }}>
                    <button
                        onClick={() => setActiveTab('Due Payments')}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '10px',
                            border: 'none',
                            background: activeTab === 'Due Payments' ? '#fff' : 'transparent',
                            color: activeTab === 'Due Payments' ? '#6366f1' : '#64748b',
                            fontWeight: '700',
                            cursor: 'pointer',
                            boxShadow: activeTab === 'Due Payments' ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none',
                            transition: '0.2s',
                            fontSize: '0.9rem'
                        }}
                    >
                        Due Payments
                    </button>
                    <button
                        onClick={() => setActiveTab('Paid')}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '10px',
                            border: 'none',
                            background: activeTab === 'Paid' ? '#fff' : 'transparent',
                            color: activeTab === 'Paid' ? '#10b981' : '#64748b',
                            fontWeight: '700',
                            cursor: 'pointer',
                            boxShadow: activeTab === 'Paid' ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none',
                            transition: '0.2s',
                            fontSize: '0.9rem'
                        }}
                    >
                        Paid
                    </button>
                    <button
                        onClick={() => setActiveTab('Quoted')}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '10px',
                            border: 'none',
                            background: activeTab === 'Quoted' ? '#fff' : 'transparent',
                            color: activeTab === 'Quoted' ? '#6366f1' : '#64748b',
                            fontWeight: '700',
                            cursor: 'pointer',
                            boxShadow: activeTab === 'Quoted' ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none',
                            transition: '0.2s',
                            fontSize: '0.9rem'
                        }}
                    >
                        Quoted
                    </button>
                    <button
                        onClick={() => setActiveTab('All')}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '10px',
                            border: 'none',
                            background: activeTab === 'All' ? '#fff' : 'transparent',
                            color: activeTab === 'All' ? '#6366f1' : '#64748b',
                            fontWeight: '700',
                            cursor: 'pointer',
                            boxShadow: activeTab === 'All' ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none',
                            transition: '0.2s',
                            fontSize: '0.9rem'
                        }}
                    >
                        All
                    </button>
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
                                {filtered.map((lead, index) => {
                                    let breakdown = [];
                                    try {
                                        if (lead.BillingBreakdown) {
                                            breakdown = JSON.parse(lead.BillingBreakdown);
                                        }
                                    } catch (e) { console.error('Parse error', e); }

                                    const hasBreakdown = breakdown.length > 0;

                                    return (
                                        <tr key={lead.LeadID} style={{ borderBottom: '1px solid #f1f5f9', verticalAlign: 'top' }}>
                                            <td style={{ padding: '16px 20px', color: '#64748b' }}>{index + 1}</td>
                                            <td style={{ padding: '16px 20px' }}>
                                                <div style={{ fontWeight: '600', marginBottom: '8px' }}>{lead.FullName}</div>
                                                {hasBreakdown && (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                        {breakdown.map((item, idx) => (
                                                            <div key={idx} style={{ fontSize: '0.75rem', color: '#6366f1', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                                                    <FileText size={10} style={{ marginRight: '4px' }} />
                                                                    {item.service}
                                                                </div>
                                                                {['Admin', 'Team Lead'].includes(user?.role) && item.invoiceNumber && (
                                                                    <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '2px 6px', borderRadius: '4px', fontWeight: '700', fontSize: '0.65rem' }}>
                                                                        INV: {item.invoiceNumber}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                                {!hasBreakdown && lead.ServiceInterested && (
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{lead.ServiceInterested}</div>
                                                )}
                                            </td>
                                            <td style={{ padding: '16px 20px' }}>
                                                {hasBreakdown ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                        {breakdown.map((item, idx) => (
                                                            <div key={idx} style={{ fontSize: '0.8rem' }}>₹{Number(item.total || 0).toLocaleString()}</div>
                                                        ))}
                                                        <div style={{ fontWeight: '700', marginTop: '4px', borderTop: '1px solid #eee', paddingTop: '4px' }}>
                                                            Total: ₹{Number(lead.PaymentTotal || 0).toLocaleString()}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span>₹{Number(lead.PaymentTotal || 0).toLocaleString()}</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '16px 20px' }}>
                                                {hasBreakdown ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                        {breakdown.map((item, idx) => (
                                                            <div key={idx} style={{ fontSize: '0.8rem', color: (parseFloat(item.total) - parseFloat(item.paid)) > 0 ? '#ef4444' : '#10b981', fontWeight: '600' }}>
                                                                ₹{(parseFloat(item.total || 0) - parseFloat(item.paid || 0)).toLocaleString()}
                                                            </div>
                                                        ))}
                                                        <div style={{ fontWeight: '800', marginTop: '4px', borderTop: '1px solid #eee', paddingTop: '4px', color: '#ef4444' }}>
                                                            Total: ₹{Number(lead.LatestPendingAmount || 0).toLocaleString()}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span style={{ color: '#ef4444', fontWeight: '700' }}>₹{Number(lead.LatestPendingAmount || 0).toLocaleString()}</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '16px 20px' }}>
                                                <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', background: '#f1f5f9', color: '#64748b' }}>{lead.Status}</span>
                                            </td>
                                            <td style={{ padding: '16px 20px', color: '#64748b' }}>
                                                {hasBreakdown ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                        {breakdown.map((item, idx) => {
                                                            const isFullyPaid = (parseFloat(item.total || 0) - parseFloat(item.paid || 0)) <= 0;
                                                            return (
                                                                <div key={idx} style={{ fontSize: '0.8rem', fontWeight: '500', color: isFullyPaid ? '#10b981' : '#64748b' }}>
                                                                    {isFullyPaid ? 'N/A' : (item.dueDate ? new Date(item.dueDate).toLocaleDateString('en-IN') : 'N/A')}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <span style={{ fontWeight: '500' }}>
                                                        {lead.Status === 'Paid' ? 'N/A' : (lead.DuePaymentDate ? new Date(lead.DuePaymentDate).toLocaleDateString('en-IN') : 'N/A')}
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ padding: '16px 20px' }}>
                                                <button onClick={() => navigate(`/leads/manage/${lead.LeadID}`)} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', width: 'auto' }}>Manage</button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentPendingLeads;
