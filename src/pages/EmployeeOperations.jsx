import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader, Users, CheckCircle, XCircle, Calendar, History, TrendingUp, Briefcase } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const EmployeeOperations = ({ user }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch(`${API_URL}/api/stats/employee/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
                });
                if (!res.ok) throw new Error('Failed to fetch employee stats');
                const result = await res.json();
                setData(result);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [id]);

    if (loading) return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
            <Loader size={40} style={{ animation: 'spin 1s linear infinite', color: '#6366f1' }} />
        </div>
    );

    if (error) return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: '#ef4444' }}>{error}</p>
            <button onClick={() => navigate('/admin')} style={{ marginTop: '20px', color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer' }}>Back to Admin Panel</button>
        </div>
    );

    if (!data) return null;
    const { employee, leads, meetings, history } = data;

    const filteredHistory = history.filter(h => {
        if (activeFilter === 'All') return true;
        if (activeFilter === 'Created') return h.ActivityType === 'Lead Creation';
        if (activeFilter === 'Success') return ['Quatation', 'quotation', 'Paid', 'Converted'].includes(h.Status);
        if (activeFilter === 'Canceled') return h.Status === 'Canceled' || h.Status === 'rejected';
        if (activeFilter === 'Meetings') return h.ActivityType === 'Meeting Action';
        return true;
    });

    const toggleFilter = (f) => setActiveFilter(activeFilter === f ? 'All' : f);

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '60px' }}>
            <UserHeader user={user} title="Employee Performance Analysis" />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }} className="fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
                    <div>
                        <button
                            onClick={() => navigate('/admin')}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', marginBottom: '20px', fontWeight: '500' }}
                        >
                            <ArrowLeft size={18} /> Back to User Management
                        </button>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '60px', height: '60px', borderRadius: '15px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(99,102,241,0.15)' }}>
                                <Users size={30} color="#6366f1" />
                            </div>
                            <div>
                                <h1 style={{ fontSize: '2rem', color: '#1e293b' }}>{employee.EmployeeName}</h1>
                                <p style={{ color: '#64748b' }}>{employee.Role} • {employee.EmployeeID}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                    <StatCard
                        active={activeFilter === 'Created'}
                        onClick={() => toggleFilter('Created')}
                        icon={<Briefcase color="#6366f1" />}
                        label="Leads Created"
                        value={leads.totalCreated}
                        color="#6366f1"
                        sub={`Success Rate: ${leads.totalCreated ? Math.round((leads.totalSuccess / leads.totalCreated) * 100) : 0}%`}
                    />
                    <StatCard
                        active={activeFilter === 'Success'}
                        onClick={() => toggleFilter('Success')}
                        icon={<CheckCircle color="#10b981" />}
                        label="Total Success"
                        value={leads.totalSuccess}
                        color="#10b981"
                        sub="Quotation Delivered"
                    />
                    <StatCard
                        active={activeFilter === 'Canceled'}
                        onClick={() => toggleFilter('Canceled')}
                        icon={<XCircle color="#ef4444" />}
                        label="Total Canceled"
                        value={leads.totalCanceled}
                        color="#ef4444"
                        sub="Dropped Opportunities"
                    />
                    {employee.Role !== 'Call Executive' && (
                        <StatCard
                            active={activeFilter === 'Meetings'}
                            onClick={() => toggleFilter('Meetings')}
                            icon={<Calendar color="#f59e0b" />}
                            label="Meetings Handled"
                            value={meetings.totalMeetings}
                            color="#f59e0b"
                            sub={`${meetings.successMeetings} Converted`}
                        />
                    )}
                </div>

                {/* Content Section */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px' }}>
                    {/* Activity History */}
                    <div className="glass-card" style={{ padding: '0' }}>
                        <div style={{ padding: '24px', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <History size={20} color="#6366f1" />
                                <h3 style={{ margin: 0 }}>Activity Detail: <span style={{ color: '#6366f1' }}>{activeFilter === 'All' ? 'Full History' : activeFilter}</span></h3>
                            </div>
                            {activeFilter !== 'All' && (
                                <button onClick={() => setActiveFilter('All')} style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: 'none', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', cursor: 'pointer' }}>Show All</button>
                            )}
                        </div>
                        <div style={{ padding: '0' }}>
                            {filteredHistory.length === 0 ? (
                                <p style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No activity matching this filter.</p>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead style={{ background: '#f8fafc' }}>
                                        <tr>
                                            <th style={{ padding: '16px 24px', fontSize: '0.85rem', color: '#64748b' }}>Action</th>
                                            <th style={{ padding: '16px 24px', fontSize: '0.85rem', color: '#64748b' }}>Subject</th>
                                            <th style={{ padding: '16px 24px', fontSize: '0.85rem', color: '#64748b' }}>Result</th>
                                            <th style={{ padding: '16px 24px', fontSize: '0.85rem', color: '#64748b' }}>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredHistory.map((h, i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                                                <td style={{ padding: '16px 24px', fontWeight: '500', color: h.ActivityType === 'Meeting Action' ? '#f59e0b' : '#6366f1' }}>{h.ActivityType}</td>
                                                <td style={{ padding: '16px 24px' }}>{h.Subject}</td>
                                                <td style={{ padding: '16px 24px' }}>
                                                    <span style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '12px', background: h.Status === 'Quatation' || h.Status === 'quotation' ? 'rgba(16,185,129,0.1)' : 'rgba(0,0,0,0.05)', color: h.Status === 'Quatation' || h.Status === 'quotation' ? '#10b981' : '#64748b' }}>
                                                        {h.Status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px 24px', color: '#94a3b8', fontSize: '0.85rem' }}>{new Date(h.Date).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    {/* Breakdown */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {employee.Role !== 'Call Executive' && (
                            <div className="glass-card">
                                <h4 style={{ marginBottom: '15px', color: '#64748b' }}>Meeting Breakdown</h4>
                                <div style={{ display: 'grid', gap: '15px' }}>
                                    <ProgressRow label="Converted" val={meetings.successMeetings} total={meetings.totalMeetings} color="#10b981" />
                                    <ProgressRow label="Followup" val={meetings.followupMeetings} total={meetings.totalMeetings} color="#6366f1" />
                                    <ProgressRow label="Rejected" val={meetings.rejectedMeetings} total={meetings.totalMeetings} color="#ef4444" />
                                </div>
                            </div>
                        )}

                        <div className="glass-card" style={{ background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', color: 'white' }}>
                            <TrendingUp size={32} style={{ marginBottom: '15px', opacity: 0.8 }} />
                            <h3>Efficiency Potential</h3>
                            <p style={{ opacity: 0.9, fontSize: '0.9rem', lineHeight: '1.5', marginTop: '10px' }}>
                                Based on the current success rate, this employee is performing within the top 20% of their role's benchmark.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, color, sub, active, onClick }) => (
    <div
        className="glass-card"
        onClick={onClick}
        style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            cursor: 'pointer',
            border: active ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.08)',
            transform: active ? 'translateY(-5px)' : 'none',
            boxShadow: active ? `0 10px 20px ${color}1a` : 'none',
            transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
    >
        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
        </div>
        <div>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '4px' }}>{label}</p>
            <p style={{ fontSize: '1.8rem', fontWeight: '700', color: '#1e293b' }}>{value || 0}</p>
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>{sub}</p>
        </div>
    </div>
);

const ProgressRow = ({ label, val, total, color }) => {
    const pct = total ? (val / total) * 100 : 0;
    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                <span>{label}</span>
                <span style={{ fontWeight: '600' }}>{val}</span>
            </div>
            <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: color, transition: '1s ease-out' }}></div>
            </div>
        </div>
    );
};

export default EmployeeOperations;
