import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, RefreshCw, UserPlus, Eye, Search } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import AssignModal from '../components/AssignModal';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const InterestedLeads = ({ user }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [selectingLead, setSelectingLead] = useState(null);

    const fetchInterestedLeads = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/leads/status/Interested`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Failed to fetch interested leads');
            const data = await res.json();
            setLeads(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInterestedLeads();
    }, []);

    const onAssign = (leadId, execId) => {
        setLeads(prev => prev.map(l => l.LeadID === leadId ? { ...l, AssignedTo: execId } : l));
    };

    const filtered = leads.filter(l =>
        l.FullName?.toLowerCase().includes(search.toLowerCase()) ||
        l.CompanyName?.toLowerCase().includes(search.toLowerCase()) ||
        l.ServiceInterested?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Interested Leads Management" />

            <div style={{ padding: '40px', maxWidth: '100%', boxSizing: 'border-box' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ color: '#1e293b', marginBottom: '4px' }}>Interested Leads</h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Newly generated leads waiting for meeting scheduling.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <span style={{ background: 'white', padding: '10px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', color: '#6366f1' }}>
                            {leads.length} Active Leads
                        </span>
                        <button onClick={fetchInterestedLeads} style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.3)', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </header>

                <div style={{ position: 'relative', marginBottom: '24px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        className="input-field"
                        style={{ paddingLeft: '44px' }}
                        placeholder="Filter interested leads..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="glass-card" style={{ padding: '0', overflowX: 'auto' }}>
                    {loading ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                            <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} /> Loading...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                            No interested leads found.
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#64748b', fontSize: '0.85rem' }}>
                                    <th style={{ padding: '16px 20px' }}>S.No</th>
                                    <th style={{ padding: '16px 20px' }}>Lead Name</th>
                                    <th style={{ padding: '16px 20px' }}>Company</th>
                                    <th style={{ padding: '16px 20px' }}>Service</th>
                                    <th style={{ padding: '16px 20px' }}>Created By</th>
                                    <th style={{ padding: '16px 20px' }}>Assignment</th>
                                    <th style={{ padding: '16px 20px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((lead, index) => (
                                    <tr key={lead.LeadID} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem' }}>{index + 1}</td>
                                        <td style={{ padding: '16px 20px', fontWeight: '600' }}>{lead.FullName}</td>
                                        <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{lead.CompanyName || 'N/A'}</td>
                                        <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{lead.ServiceInterested || 'N/A'}</td>
                                        <td style={{ padding: '16px 20px', color: '#6366f1', fontWeight: '500' }}>{lead.CreatorName || 'N/A'}</td>
                                        <td style={{ padding: '16px 20px' }}>
                                            {lead.AssignedTo ? (
                                                <span style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: '600', padding: '4px 10px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '20px' }}>Assigned</span>
                                            ) : (
                                                <span style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: '600', padding: '4px 10px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '20px' }}>Pending</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '16px 20px', display: 'flex', gap: '12px' }}>
                                            <button
                                                onClick={() => setSelectingLead(lead)}
                                                disabled={!!lead.AssignedTo}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    background: '#6366f1',
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '8px 16px',
                                                    borderRadius: '8px',
                                                    fontSize: '0.8rem',
                                                    fontWeight: '600',
                                                    cursor: lead.AssignedTo ? 'not-allowed' : 'pointer',
                                                    opacity: lead.AssignedTo ? 0.5 : 1
                                                }}
                                            >
                                                <UserPlus size={14} /> Assign
                                            </button>
                                            <button
                                                onClick={() => navigate(`/leads/manage/${lead.LeadID}`)}
                                                disabled={!!lead.AssignedTo}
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
                                                    cursor: lead.AssignedTo ? 'not-allowed' : 'pointer',
                                                    opacity: lead.AssignedTo ? 0.5 : 1
                                                }}
                                            >
                                                <Eye size={14} /> Manage
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {selectingLead && (
                <AssignModal
                    lead={selectingLead}
                    onClose={() => setSelectingLead(null)}
                    onAssign={onAssign}
                />
            )}
        </div>
    );
};

export default InterestedLeads;
