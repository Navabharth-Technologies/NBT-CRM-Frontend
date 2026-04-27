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

    if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader size={40} className="animate-spin" /></div>;
    if (error) return <div style={{ padding: '40px', textAlign: 'center' }}><p>{error}</p></div>;
    if (!data) return null;

    const { employee, leads, meetings, history } = data;

    const filteredHistory = history.filter(h => {
        if (activeFilter === 'All') return true;
        if (activeFilter === 'Created') return h.ActivityType === 'Lead Creation';
        if (activeFilter === 'Success') return ['Quatation', 'quotation', 'Paid', 'Converted'].includes(h.Status);
        if (activeFilter === 'Canceled') return h.Status === 'Canceled' || h.Status === 'rejected';
        if (activeFilter === 'Meetings') return h.ActivityType === 'Meeting Action';
        if (activeFilter === 'Sessions') return ['Online', 'Offline'].includes(h.ActivityType);
        return true;
    });

    const toggleFilter = (f) => setActiveFilter(activeFilter === f ? 'All' : f);

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
            <UserHeader user={user} title="Performance Analysis" />
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
                <button onClick={() => navigate('/admin')} style={{ color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '20px' }}>← Back</button>
                <h1>{employee.EmployeeName}</h1>
                <p>{employee.Role} • {employee.EmployeeID}</p>

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
                    {['All', 'Created', 'Success', 'Canceled', 'Meetings', 'Sessions'].map(f => (
                        <button
                            key={f}
                            onClick={() => toggleFilter(f)}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '20px',
                                fontSize: '0.8rem',
                                fontWeight: '600',
                                border: '1px solid #6366f1',
                                background: activeFilter === f ? '#6366f1' : 'white',
                                color: activeFilter === f ? 'white' : '#6366f1',
                                cursor: 'pointer',
                                transition: '0.2s'
                            }}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px' }}>
                    <StatCard label="Leads Created" value={leads.totalCreated} color="#6366f1" />
                    <StatCard label="Successes" value={leads.totalSuccess} color="#10b981" />
                    <StatCard label="Canceled" value={leads.totalCanceled} color="#ef4444" />
                </div>

                <div className="glass-card" style={{ marginTop: '40px', padding: '0' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '16px' }}>Action</th>
                                <th style={{ padding: '16px' }}>Subject</th>
                                <th style={{ padding: '16px' }}>Status</th>
                                <th style={{ padding: '16px' }}>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHistory.map((h, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '16px' }}>{h.ActivityType}</td>
                                    <td style={{ padding: '16px' }}>{h.Subject}</td>
                                    <td style={{ padding: '16px' }}>{h.Status}</td>
                                    <td style={{ padding: '16px' }}>{new Date(h.Date).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ label, value, color }) => (
    <div className="glass-card" style={{ borderLeft: `4px solid ${color}` }}>
        <p style={{ fontSize: '0.9rem', color: '#64748b' }}>{label}</p>
        <h2 style={{ color }}>{value}</h2>
    </div>
);

export default EmployeeOperations;
