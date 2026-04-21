import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit, Search, Loader, RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const statusColors = {
    'Interested': { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' },
    'Not Interested': { bg: 'rgba(239,68,68,0.12)', color: '#f87171' },
    'followup': { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    'busy': { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' },
    'invalid': { bg: 'rgba(239,68,68,0.08)', color: '#ef4444' },
    'not answere': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'not available': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
};

import BackButton from '../components/BackButton';

const LeadList = ({ user }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const fetchLeads = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/leads`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Failed to fetch leads');
            setLeads(await res.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLeads(); }, []);

    const filtered = leads.filter(l =>
        l.FullName?.toLowerCase().includes(search.toLowerCase()) ||
        l.CompanyName?.toLowerCase().includes(search.toLowerCase()) ||
        l.ServiceInterested?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ padding: '40px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <BackButton to="/dashboard" />
                    <h1 style={{ margin: 0 }}>Lead Database
                        <span style={{ fontSize: '0.85rem', fontWeight: '400', color: '#94a3b8', marginLeft: '12px' }}>{leads.length} total</span>
                    </h1>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button onClick={fetchLeads} style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.3)', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                        <RefreshCw size={16} />
                    </button>
                    {user?.role !== 'Admin' && (
                        <button className="btn-primary" onClick={() => navigate('/leads/new')}>+ New Lead</button>
                    )}
                </div>
            </header>

            {/* Search Bar */}
            <div style={{ position: 'relative', marginBottom: '24px' }}>
                <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                    className="input-field"
                    style={{ paddingLeft: '44px' }}
                    placeholder="Search leads by name, company, or service..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {error && (
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px' }}>
                    ⚠️ {error} — <button onClick={fetchLeads} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Retry</button>
                </div>
            )}

            <div className="glass-card" style={{ padding: '0' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} /> Loading leads...
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                        {search ? `No leads matching "${search}"` : 'No leads yet. Create your first lead!'}
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#64748b', fontSize: '0.85rem' }}>
                                <th style={{ padding: '16px 20px' }}>#</th>
                                <th style={{ padding: '16px 20px' }}>Name</th>
                                <th style={{ padding: '16px 20px' }}>Company</th>
                                <th style={{ padding: '16px 20px' }}>Service</th>
                                <th style={{ padding: '16px 20px' }}>Status</th>
                                <th style={{ padding: '16px 20px' }}>Date</th>
                                <th style={{ padding: '16px 20px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((lead, i) => {
                                const sc = statusColors[lead.Status] || { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' };
                                return (
                                    <tr key={lead.LeadID} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: '0.15s' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem' }}>{lead.LeadID}</td>
                                        <td style={{ padding: '16px 20px', fontWeight: '600' }}>{lead.FullName}</td>
                                        <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{lead.CompanyName || '—'}</td>
                                        <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{lead.ServiceInterested || '—'}</td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <span style={{ padding: '4px 12px', background: sc.bg, color: sc.color, borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>
                                                {lead.Status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem' }}>
                                            {lead.CreatedAt ? new Date(lead.CreatedAt).toLocaleDateString() : '—'}
                                        </td>
                                        <td style={{ padding: '16px 20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                                            <Eye size={17} style={{ cursor: 'pointer', color: '#6366f1' }} onClick={() => navigate(`/leads/${lead.LeadID}`)} title="View" />
                                            <Edit size={17} style={{ cursor: 'pointer', color: '#94a3b8' }} title="Edit" />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default LeadList;
