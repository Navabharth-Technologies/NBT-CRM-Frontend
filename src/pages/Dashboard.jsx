import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UserPlus, List, Settings, LogOut, Loader, AlertCircle, BarChart, Calendar, Clock, FileText, CreditCard, Navigation, Activity } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Dashboard = ({ user, onLogout }) => {
    const navigate = useNavigate();
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchOverview = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/stats/overview`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Failed to load dashboard stats');
            const data = await res.json();
            setOverview(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOverview();
    }, [fetchOverview]);

    const statsConfig = [
        { label: 'Total Leads', key: 'totalLeads', color: '#6366f1' },
        { label: 'Conversions', key: 'conversions', color: '#10b981' },
        { label: 'Pending', key: 'pending', color: '#f59e0b' },
        ...(user?.role !== 'Call Executive' && user?.role !== 'Field Executive' ? [
            { label: 'Revenue', key: 'totalRevenue', color: '#ec4899', isCurrency: true },
            { label: 'Due Revenue', key: 'dueRevenue', color: '#f43f5e', isCurrency: true }
        ] : [])
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', overflow: 'hidden', background: '#f8fafc' }}>
            <aside style={{
                width: '260px',
                minWidth: '260px',
                flexShrink: 0,
                background: 'white',
                borderRight: '1px solid #e2e8f0',
                padding: '30px',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <h2 style={{ color: '#6366f1', marginBottom: '40px', fontSize: '1.8rem', fontWeight: '800' }}>CRM Portal</h2>
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <Link to="/dashboard" style={navActiveStyle}><LayoutDashboard size={20} /> Dashboard</Link>
                    {user?.role !== 'Admin' && <Link to="/leads/new" style={navStyle}><UserPlus size={20} /> New Lead</Link>}
                    <Link to="/leads" style={navStyle}><List size={20} /> {user?.role === 'Field Executive' ? 'Assigned Leads' : 'Leads List'}</Link>
                    {(user?.role === 'Field Marketing' || user?.role === 'Call Executive') && (
                        <>
                            {user?.role === 'Field Marketing' && <Link to="/leads/interested" style={navStyle}><BarChart size={20} /> Interested Leads</Link>}
                            <Link to="/leads/lead-gen-followup" style={navStyle}><Clock size={20} /> Lead Gen Follow-up</Link>
                            {user?.role === 'Field Marketing' && (
                                <>
                                    <Link to="/leads/meeting-followup" style={navStyle}><Calendar size={20} /> Meeting Follow-up</Link>
                                    <Link to="/leads/quotation-needed" style={navStyle}><FileText size={20} /> Quotation Requests</Link>
                                    <Link to="/leads/payment-pending" style={navStyle}><CreditCard size={20} /> Payment Pending</Link>
                                    <Link to="/tracking" style={navStyle}><Navigation size={20} /> Live Tracking</Link>
                                </>
                            )}
                        </>
                    )}
                    {user?.role === 'Admin' && (
                        <>
                            <Link to="/tracking" style={navStyle}><Navigation size={20} /> Live Tracking</Link>
                            <Link to="/admin" style={navStyle}><Settings size={20} /> Admin Tools</Link>
                            <Link to="/admin/history" style={navStyle}><Activity size={20} /> Lead History</Link>
                        </>
                    )}
                </nav>
                <button onClick={() => { onLogout(); navigate('/'); }} style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '10px', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '15px', fontWeight: '600' }}>
                    <LogOut size={20} /> Logout
                </button>
            </aside>

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflow: 'hidden' }}>
                <UserHeader user={user} title={`${user?.role?.replace('_', ' ')} Overview`} />
                <section style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                        {statsConfig.map((stat, i) => (
                            <div key={i} className="glass-card" style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                <p style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600' }}>{stat.label}</p>
                                <h2 style={{ fontSize: '2.2rem', marginTop: '12px', color: stat.color }}>
                                    {loading ? '...' : (stat.isCurrency ? `₹${(overview?.stats?.[stat.key] || 0).toLocaleString()}` : (overview?.stats?.[stat.key] || 0))}
                                </h2>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
};

const navStyle = { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', color: '#64748b', textDecoration: 'none', borderRadius: '12px', transition: '0.2s' };
const navActiveStyle = { ...navStyle, color: 'white', background: '#6366f1' };

export default Dashboard;
