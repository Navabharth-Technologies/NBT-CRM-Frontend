import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
<<<<<<< HEAD
import { LayoutDashboard, UserPlus, List, Settings, LogOut, Loader, AlertCircle, BarChart, Calendar, Clock, FileText, CreditCard, Navigation } from 'lucide-react';
=======
import { LayoutDashboard, UserPlus, List, Settings, LogOut, Loader, AlertCircle, BarChart, Calendar, Clock, FileText, CreditCard } from 'lucide-react';
>>>>>>> 9d58e681cbd3a8e69bab6cd436b91b63f5f15e20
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
        { label: 'Revenue', key: 'totalRevenue', color: '#ec4899', isCurrency: true }
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', overflow: 'hidden', background: '#f8fafc' }}>
            {/* Sidebar */}
            <aside style={{
                width: '260px',
                minWidth: '260px',
                flexShrink: 0,
                background: 'var(--bg-card)',
                borderRight: '1px solid var(--border-color)',
                padding: '30px',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <h2 style={{ color: 'var(--primary)', marginBottom: '40px', fontSize: '1.8rem', fontWeight: '800' }}>CRM Portal</h2>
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
<<<<<<< HEAD
                                    <Link to="/tracking" style={navStyle}><Navigation size={20} /> Live Tracking</Link>
=======
>>>>>>> 9d58e681cbd3a8e69bab6cd436b91b63f5f15e20
                                </>
                            )}
                        </>
                    )}
<<<<<<< HEAD
                    {user?.role === 'Admin' && (
                        <>
                            <Link to="/tracking" style={navStyle}><Navigation size={20} /> Live Tracking</Link>
                            <Link to="/admin" style={navStyle}><Settings size={20} /> Admin Tools</Link>
                        </>
                    )}
=======
                    {user?.role === 'Admin' && <Link to="/admin" style={navStyle}><Settings size={20} /> Admin Tools</Link>}
>>>>>>> 9d58e681cbd3a8e69bab6cd436b91b63f5f15e20
                </nav>
                <button onClick={() => { onLogout(); navigate('/'); }} style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', padding: '15px', fontWeight: '600' }}>
                    <LogOut size={20} /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflow: 'hidden' }}>
                <UserHeader user={user} title={`${user?.role?.replace('_', ' ')} Overview`} />

                <section style={{
                    padding: '24px',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    flex: 1,
                    width: '100%',
                    boxSizing: 'border-box'
                }}>
                    {error && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '15px', borderRadius: '12px', marginBottom: '30px' }}>
                            <AlertCircle size={20} /> {error}
                        </div>
                    )}

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                        gap: '20px',
                        marginBottom: '32px',
                        width: '100%'
                    }}>
                        {statsConfig.map((stat, i) => (
                            <div key={i} className="glass-card" style={{ background: 'white', border: '1px solid rgba(0,0,0,0.05)' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase' }}>{stat.label}</p>
                                <h2 style={{ fontSize: '2.2rem', marginTop: '12px', color: stat.color }}>
                                    {loading ? '...' : (stat.isCurrency ? `₹${(overview?.stats?.[stat.key] || 0).toLocaleString()}` : (overview?.stats?.[stat.key] || 0))}
                                </h2>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }}>
                        <div className="glass-card" style={{ background: 'white', minHeight: '400px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                                <h3>Recent Lead Activity</h3>
                                <Link to="/leads" style={{ fontSize: '0.85rem', color: 'var(--primary)', textDecoration: 'none' }}>View all leads</Link>
                            </div>

                            {loading ? (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px' }}>
                                    <Loader size={30} style={{ animation: 'spin 1s linear infinite' }} color="#6366f1" />
                                </div>
                            ) : overview?.recentActivity?.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {overview.recentActivity.map((activity, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                                            <div>
                                                <p style={{ fontWeight: '600' }}>{activity.FullName}</p>
                                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status changed to <span style={{ color: 'var(--primary)' }}>{activity.Status}</span></p>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                    {activity.CallDate ? new Date(activity.CallDate).toLocaleDateString() : new Date(activity.UpdatedAt || activity.CreatedAt).toLocaleDateString()}
                                                </p>
                                                <Link to={`/leads/${activity.LeadID}`} style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}>View Detail</Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '60px' }}>No recent activities to show.</p>
                            )}
                        </div>
                    </div>
                </section>
            </main>

        </div>
    );
};

const navStyle = { display: 'flex', alignItems: 'center', gap: '10px', padding: '5px 5px', color: 'var(--text-muted)', textDecoration: 'none', borderRadius: '10px', transition: '0.2s', fontWeight: '300' };
const navActiveStyle = { ...navStyle, color: 'white', background: 'var(--primary)', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)' };

export default Dashboard;
