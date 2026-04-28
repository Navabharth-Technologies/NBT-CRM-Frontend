import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, RefreshCw, Eye, Search, Calendar, Clock, UserPlus } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const LeadGenFollowupLeads = ({ user }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const fetchLeadGenFollowups = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/leads/status/call-followup?type=lead-gen`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Failed to fetch lead gen follow-ups');
            const data = await res.json();
            setLeads(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeadGenFollowups();
    }, []);

    const filtered = leads.filter(l =>
        l.FullName?.toLowerCase().includes(search.toLowerCase()) ||
        l.CompanyName?.toLowerCase().includes(search.toLowerCase()) ||
        l.ServiceInterested?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Pre-Meeting Nurturing" />

            <div style={{ padding: '40px', maxWidth: '100%', boxSizing: 'border-box' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ color: '#1e293b', marginBottom: '4px' }}>Lead Gen Follow-up</h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Initial follow-ups set during lead creation (Pre-meeting).</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <span style={{ background: 'white', padding: '10px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', color: '#10b981' }}>
                            {leads.length} Leads to Nurture
                        </span>
                        <button onClick={fetchLeadGenFollowups} style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </header>

                <div style={{ position: 'relative', marginBottom: '24px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        className="input-field"
                        style={{ paddingLeft: '44px' }}
                        placeholder="Search leads..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="glass-card" style={{ padding: '0', overflowX: 'auto' }}>
                    {loading ? (
                        <div style={{ padding: '80px', textAlign: 'center', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                            <Loader size={24} style={{ animation: 'spin 1s linear infinite' }} /> Loading...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: '80px', textAlign: 'center' }}>
                            <p style={{ color: '#94a3b8' }}>No initial follow-up leads found.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                                    <th style={{ padding: '20px' }}>Lead Name</th>
                                    <th style={{ padding: '20px' }}>Follow-up Date</th>
                                    <th style={{ padding: '20px' }}>Preferred Time</th>
                                    <th style={{ padding: '20px' }}>Company</th>
                                    <th style={{ padding: '20px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(lead => (
                                    <tr key={lead.LeadID} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '20px', fontWeight: '700' }}>{lead.FullName}</td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                                                <Calendar size={14} />
                                                {lead.FollowupDate ? new Date(lead.FollowupDate).toLocaleDateString() : 'N/A'}
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Clock size={14} />
                                                {lead.FollowupTime || 'N/A'}
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px', color: '#64748b' }}>{lead.CompanyName || 'N/A'}</td>
                                        <td style={{ padding: '20px' }}>
                                            <button
                                                onClick={() => navigate(user?.role === 'Call Executive' ? `/leads/call-manage/${lead.LeadID}` : `/leads/manage/${lead.LeadID}`)}
                                                style={{
                                                    background: 'rgba(16,185,129,0.1)',
                                                    color: '#10b981',
                                                    border: 'none',
                                                    padding: '8px 16px',
                                                    borderRadius: '8px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Manage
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

export default LeadGenFollowupLeads;
