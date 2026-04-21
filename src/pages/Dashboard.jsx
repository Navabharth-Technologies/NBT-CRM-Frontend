import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UserPlus, List, BarChart, Settings, LogOut, Bell, User, Loader, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

import BackButton from '../components/BackButton';

const Dashboard = ({ user, onLogout }) => {
    const navigate = useNavigate();
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showProfile, setShowProfile] = useState(false);
    const [profileData, setProfileData] = useState(null);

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

    const fetchProfile = async () => {
        try {
            const res = await fetch(`${API_URL}/api/auth/me`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                const data = await res.json();
                setProfileData(data);
                setShowProfile(true);
            }
        } catch (err) {
            console.error('Profile fetch error:', err);
        }
    };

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
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <aside style={{ width: '260px', background: 'var(--bg-card)', borderRight: '1px solid var(--border-color)', padding: '30px', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ color: 'var(--primary)', marginBottom: '40px', fontSize: '1.8rem', fontWeight: '800' }}>CRM Portal</h2>
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <Link to="/dashboard" style={navActiveStyle}><LayoutDashboard size={20} /> Dashboard</Link>
                    {user?.role !== 'Admin' && <Link to="/leads/new" style={navStyle}><UserPlus size={20} /> New Lead</Link>}
                    <Link to="/leads" style={navStyle}><List size={20} /> Leads List</Link>
                    {user?.role === 'Admin' && <Link to="/admin" style={navStyle}><Settings size={20} /> Admin Tools</Link>}
                </nav>
                <button onClick={() => { onLogout(); navigate('/'); }} style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', padding: '15px', fontWeight: '600' }}>
                    <LogOut size={20} /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
                <header style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid var(--border-color)', background: 'white' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <BackButton to="/" />
                        <h3 style={{ margin: 0 }}>{user?.role ? user.role.replace('_', ' ') : 'System'} Overview</h3>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <Bell size={20} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
                        <div
                            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                            onClick={fetchProfile}
                        >
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ fontWeight: '600', fontSize: '0.95rem' }}>{user.name}</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{user.role}</p>
                            </div>
                            <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                                {user.name.charAt(0)}
                            </div>
                        </div>
                    </div>
                </header>

                <section style={{ padding: '40px', overflowY: 'auto' }}>
                    {error && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '15px', borderRadius: '12px', marginBottom: '30px' }}>
                            <AlertCircle size={20} /> {error}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                        {statsConfig.map((stat, i) => (
                            <div key={i} className="glass-card" style={{ background: 'white', border: '1px solid rgba(0,0,0,0.05)' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase' }}>{stat.label}</p>
                                <h2 style={{ fontSize: '2.2rem', marginTop: '12px', color: stat.color }}>
                                    {loading ? '...' : (stat.isCurrency ? `₹${(overview?.stats?.[stat.key] || 0).toLocaleString()}` : (overview?.stats?.[stat.key] || 0))}
                                </h2>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '30px' }}>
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
                                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(activity.UpdatedAt || activity.CreatedAt).toLocaleDateString()}</p>
                                                <Link to={`/leads/${activity.LeadID}`} style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}>View Detail</Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '60px' }}>No recent activities to show.</p>
                            )}
                        </div>

                        <div className="glass-card" style={{ background: 'white' }}>
                            <h3>Upcoming Tasks</h3>
                            <p style={{ color: 'var(--text-muted)', marginTop: '20px', fontSize: '0.9rem' }}>Feature coming soon: Meeting reminders and follow-up alerts will appear here.</p>
                        </div>
                    </div>
                </section>
            </main>

            {/* Profile Detail Overlay */}
            {showProfile && profileData && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setShowProfile(false)}>
                    <div style={{ background: 'white', width: '400px', borderRadius: '20px', padding: '30px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                            <h2 style={{ fontSize: '1.2rem' }}>My Profile</h2>
                            <button onClick={() => setShowProfile(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
                        </div>

                        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                            <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', borderRadius: '24px', margin: '0 auto 15px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '2rem', fontWeight: 'bold' }}>
                                {profileData.EmployeeName?.charAt(0)}
                            </div>
                            <h3>{profileData.EmployeeName}</h3>
                            <p style={{ color: '#6366f1', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase' }}>{profileData.Role}</p>
                        </div>

                        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px', display: 'grid', gap: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#94a3b8' }}>Employee ID</span>
                                <span style={{ fontWeight: '500' }}>{profileData.EmployeeID || '—'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#94a3b8' }}>Email</span>
                                <span style={{ fontWeight: '500' }}>{profileData.Email}</span>
                            </div>
                            {profileData.ContactNumber && (
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: '#94a3b8' }}>Contact Number</span>
                                    <span style={{ fontWeight: '500' }}>{profileData.ContactNumber}</span>
                                </div>
                            )}
                            {profileData.CreatedAt && (
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: '#94a3b8' }}>Joined Date</span>
                                    <span style={{ fontWeight: '500' }}>{new Date(profileData.CreatedAt).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={onLogout}
                            style={{
                                width: '100%',
                                marginTop: '30px',
                                padding: '14px',
                                background: '#ef4444',
                                border: 'none',
                                borderRadius: '12px',
                                color: 'white',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '10px',
                                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)'
                            }}
                        >
                            Log Out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const navStyle = { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 15px', color: 'var(--text-muted)', textDecoration: 'none', borderRadius: '10px', transition: '0.2s', fontWeight: '500' };
const navActiveStyle = { ...navStyle, color: 'white', background: 'var(--primary)', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)' };

export default Dashboard;
