import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, Search, Calendar, CheckCircle2, XCircle, User, Filter, ArrowLeft } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const LeadHistory = ({ user }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [selectedDate, setSelectedDate] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await fetch(`${API_URL}/api/leads/history`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token')}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setLeads(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const filteredLeads = leads.filter(l => {
        const matchesSearch = l.FullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            l.Phone.includes(searchTerm);
        const matchesFilter = filterStatus === 'All' || l.Status === filterStatus;

        const leadDate = l.UpdatedAt ? new Date(l.UpdatedAt).toISOString().split('T')[0] : '';
        const matchesDate = !selectedDate || leadDate === selectedDate;

        return matchesSearch && matchesFilter && matchesDate;
    });

    if (loading) return <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader size={40} className="spin" color="#6366f1" /></div>;

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title="Lead Archives & History" />

            <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', flex: 1, width: '100%' }}>
                <header style={{ marginBottom: '40px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                        <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '700' }}><ArrowLeft size={18} /> Admin Portal</button>
                    </div>
                    <h1 style={{ fontSize: '2.2rem', color: '#1e293b' }}>Lead History</h1>
                    <p style={{ color: '#64748b' }}>Records of all converted, rejected, and canceled leads.</p>
                </header>

                <div className="glass-card" style={{ padding: '24px', marginBottom: '30px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            className="input-field"
                            style={{ paddingLeft: '45px' }}
                            placeholder="Search by name or phone..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Calendar size={18} color="#94a3b8" />
                        <input
                            type="date"
                            className="input-field"
                            style={{ width: '160px' }}
                            value={selectedDate}
                            onChange={e => setSelectedDate(e.target.value)}
                        />
                        {selectedDate && (
                            <button
                                onClick={() => setSelectedDate('')}
                                style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Filter size={18} color="#94a3b8" />
                        <select className="input-field" style={{ width: '180px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                            <option value="All">All Statuses</option>
                            <option value="Paid">Paid / Joined</option>
                            <option value="Due Payment">Due Payment</option>
                            <option value="Quatation">Converted (Quote Uploaded)</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Canceled">Canceled</option>
                            <option value="Not Interested">Not Interested</option>
                        </select>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                                <th style={thStyle}>S.No</th>
                                <th style={thStyle}>Lead Name</th>
                                <th style={thStyle}>Final Status</th>
                                <th style={thStyle}>Contact</th>
                                <th style={thStyle}>Executive</th>
                                <th style={thStyle}>Date</th>
                                <th style={thStyle}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLeads.map((l, index) => (
                                <tr key={l.LeadID} style={{ borderBottom: '1px solid #f1f5f9' }} className="row-hover">
                                    <td style={{ ...tdStyle, fontWeight: '700', color: '#94a3b8' }}>{index + 1}</td>
                                    <td style={tdStyle}>
                                        <p style={{ fontWeight: '700', margin: 0 }}>{l.FullName}</p>
                                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>ID: {l.LeadID}</p>
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: '800',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            background: l.Status === 'Paid' ? '#dcfce7' :
                                                l.Status === 'Due Payment' ? '#fef9c3' :
                                                    l.Status === 'Quatation' ? '#e0e7ff' : '#fee2e2',
                                            color: l.Status === 'Paid' ? '#166534' :
                                                l.Status === 'Due Payment' ? '#854d0e' :
                                                    l.Status === 'Quatation' ? '#3730a3' : '#991b1b'
                                        }}>
                                            {l.Status === 'Paid' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                            {l.Status === 'Quatation' ? 'Converted' : l.Status}
                                        </span>
                                    </td>
                                    <td style={tdStyle}>{l.Phone}</td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '24px', height: '24px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={12} /></div>
                                            <span style={{ fontSize: '0.85rem' }}>{l.AssignedToName || 'Unassigned'}</span>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem', color: '#64748b' }}>
                                            <Calendar size={14} /> {new Date(l.UpdatedAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <button onClick={() => navigate(`/leads/${l.LeadID}`)} className="view-btn">View Details</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredLeads.length === 0 && (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                            No archived leads match your search criteria.
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .glass-card { background: white; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); border: 1px solid #e2e8f0; }
                .input-field { padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; font-size: 0.9rem; }
                .input-field:focus { outline: none; border-color: #6366f1; }
                .row-hover:hover { background: #f8fafc; }
                .view-btn { padding: 6px 12px; border-radius: 8px; border: 1px solid #6366f1; color: #6366f1; background: transparent; cursor: pointer; font-size: 0.8rem; font-weight: 600; }
                .view-btn:hover { background: #6366f1; color: white; }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

const thStyle = { padding: '16px 20px', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' };
const tdStyle = { padding: '20px' };

export default LeadHistory;
