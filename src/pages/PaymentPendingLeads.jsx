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

            <div style={{ padding: '40px', maxWidth: '100%', boxSizing: 'border-box' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ color: '#1e293b', marginBottom: '4px' }}>Payment Pending</h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Leads with quotations sent, waiting for payment/finalization.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <span style={{ background: 'white', padding: '10px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', color: '#10b981' }}>
                            <CreditCard size={18} /> {leads.length} Pending
                        </span>
                        <button onClick={fetchPaymentPending} style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.3)', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </header>

                <div style={{ position: 'relative', marginBottom: '24px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        className="input-field"
                        style={{ paddingLeft: '44px' }}
                        placeholder="Search by name, company, or service..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="glass-card" style={{ padding: '0', overflowX: 'auto', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
                    {loading ? (
                        <div style={{ padding: '80px', textAlign: 'center', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                            <Loader size={24} style={{ animation: 'spin 1s linear infinite' }} /> Loading payment pending leads...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: '80px', textAlign: 'center' }}>
                            <div style={{ width: '64px', height: '64px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#94a3b8' }}>
                                <CreditCard size={28} />
                            </div>
                            <h3 style={{ color: '#1e293b', marginBottom: '8px' }}>No pending payments found</h3>
                            <p style={{ color: '#94a3b8' }}>You don't have any leads waiting for payment.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    <th style={{ padding: '20px' }}>Client / Company</th>
                                    <th style={{ padding: '20px' }}>Total Amount</th>
                                    <th style={{ padding: '20px' }}>Pending Balance</th>
                                    <th style={{ padding: '20px' }}>Quotation Date</th>
                                    <th style={{ padding: '20px' }}>Quotation</th>
                                    <th style={{ padding: '20px' }}>Status</th>
                                    <th style={{ padding: '20px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(lead => (
                                    <tr key={lead.LeadID} style={{ borderBottom: '1px solid #f1f5f9', transition: '0.2s' }}>
                                        <td style={{ padding: '20px' }}>
                                            <p style={{ fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>{lead.FullName}</p>
                                            <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{lead.CompanyName || 'No Company'}</p>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <span style={{ fontWeight: '700', color: '#1e293b' }}>
                                                {lead.PaymentTotal ? `₹${Number(lead.PaymentTotal).toLocaleString()}` : '—'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <span style={{ fontWeight: '700', color: lead.Status === 'Canceled' ? '#94a3b8' : '#ef4444' }}>
                                                {lead.LatestPendingAmount ? `₹${Number(lead.LatestPendingAmount).toLocaleString()}` : (lead.Status === 'Quatation' ? 'Pending' : (lead.Status === 'Canceled' ? 'N/A' : '—'))}
                                            </span>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <span style={{ color: '#64748b', fontSize: '0.9rem' }}>
                                                {lead.QuotedDate ? new Date(lead.QuotedDate).toLocaleDateString() : '—'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            {lead.QuotationPath ? (
                                                <a href={`${API_URL}${lead.QuotationPath}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: '600', textDecoration: 'none', background: 'rgba(16,185,129,0.1)', padding: '6px 12px', borderRadius: '8px', width: 'fit-content', fontSize: '0.85rem' }}>
                                                    <FileText size={14} /> View PDF
                                                </a>
                                            ) : (
                                                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Not Available</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <span style={{ 
                                                padding: '6px 12px', 
                                                background: lead.Status === 'Converted' ? '#10b98120' : (lead.Status === 'Canceled' || lead.Status === 'Rejected' ? '#ef444420' : '#f59e0b20'), 
                                                color: lead.Status === 'Converted' ? '#10b981' : (lead.Status === 'Canceled' || lead.Status === 'Rejected' ? '#ef4444' : '#f59e0b'), 
                                                borderRadius: '20px', 
                                                fontSize: '0.75rem', 
                                                fontWeight: '700',
                                                textTransform: 'uppercase'
                                            }}>
                                                {lead.Status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <button
                                                onClick={() => navigate(`/leads/manage/${lead.LeadID}`)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    background: 'white',
                                                    color: '#6366f1',
                                                    border: '1.5px solid #6366f1',
                                                    padding: '8px 18px',
                                                    borderRadius: '10px',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '700',
                                                    cursor: 'pointer',
                                                    transition: '0.2s'
                                                }}
                                            >
                                                <Eye size={16} /> Manage
                                            </button>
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
