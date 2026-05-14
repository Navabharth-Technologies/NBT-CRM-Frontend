import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, RefreshCw, Eye, Search, CheckCircle } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import { stripEmojis } from '../utils/stringUtils';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const FinalizedLeads = ({ user }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const fetchFinalizedLeads = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/leads/finalized`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Failed to fetch finalized leads');
            const data = await res.json();
            setLeads(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFinalizedLeads();
    }, []);

    const filtered = leads.filter(l =>
        l.FullName?.toLowerCase().includes(search.toLowerCase()) ||
        l.CompanyName?.toLowerCase().includes(search.toLowerCase()) ||
        l.ServiceInterested?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Finalized Leads Management" />

            <div style={{ padding: '40px', maxWidth: '100%', boxSizing: 'border-box' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ color: '#1e293b', marginBottom: '4px' }}>Finalized Leads</h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Leads successfully closed or moved to quotation by you.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <span style={{ background: 'white', padding: '10px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', color: '#10b981' }}>
                            {leads.length} Finalized
                        </span>
                        <button onClick={fetchFinalizedLeads} style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </header>

                <div style={{ position: 'relative', marginBottom: '24px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        className="input-field"
                        style={{ paddingLeft: '44px' }}
                        placeholder="Search finalized leads..."
                        value={search}
                        onChange={e => setSearch(stripEmojis(e.target.value))}
                    />
                </div>

                <div className="glass-card" style={{ padding: '0', overflowX: 'auto' }}>
                    {loading ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                            <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} /> Loading...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                            No finalized leads found.
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)', color: '#64748b', fontSize: '0.85rem' }}>
                                    <th style={{ padding: '16px 20px' }}>S.No</th>
                                    <th style={{ padding: '16px 20px' }}>Lead Name</th>
                                    <th style={{ padding: '16px 20px' }}>Company</th>
                                    <th style={{ padding: '16px 20px' }}>Service</th>
                                    <th style={{ padding: '16px 20px' }}>Assigned By</th>
                                    <th style={{ padding: '16px 20px' }}>Status</th>
                                    <th style={{ padding: '16px 20px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((lead, index) => (
                                    <tr key={lead.LeadID} style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.5)', transition: '0.2s' }}>
                                        <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem' }}>{index + 1}</td>
                                        <td style={{ padding: '16px 20px', fontWeight: '600' }}>{lead.FullName}</td>
                                        <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{lead.CompanyName || 'N/A'}</td>
                                        <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{lead.ServiceInterested || 'N/A'}</td>
                                        <td style={{ padding: '16px 20px', color: '#6366f1', fontWeight: '500' }}>{lead.AssignedByName || 'N/A'}</td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                background: lead.Status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                                                color: lead.Status === 'Paid' ? '#10b981' : '#6366f1',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                fontWeight: '600'
                                            }}>
                                                {lead.Status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <button
                                                onClick={() => navigate(`/leads/${lead.LeadID}`)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    background: 'rgba(99,102,241,0.1)',
                                                    color: '#6366f1',
                                                    border: '1px solid rgba(99,102,241,0.2)',
                                                    padding: '8px 16px',
                                                    borderRadius: '8px',
                                                    fontSize: '0.8rem',
                                                    fontWeight: '600',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Eye size={14} /> View Details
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

export default FinalizedLeads;
