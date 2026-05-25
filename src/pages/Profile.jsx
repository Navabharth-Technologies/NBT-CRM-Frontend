import { useState, useEffect } from 'react';
import { Mail, IdCard, X, LogOut, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const Profile = ({ user }) => {
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch(`${API_URL}/api/auth/me`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
                });
                if (res.ok) {
                    setProfileData(await res.json());
                } else {
                    // If unauthorized, go to login
                    if (res.status === 401) {
                        handleLogout();
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleLogout = () => {
        const crmUser = JSON.parse(localStorage.getItem('crm_user') || '{}');
        const role = user?.role || user?.Role || crmUser?.role || crmUser?.Role;
        const isOnline = profileData?.IsOnline || user?.IsOnline || crmUser?.IsOnline;
        const cleanRole = String(role || '').trim().toLowerCase();

        if ((cleanRole === 'field executive' || cleanRole === 'field_executive' || cleanRole === 'call executive' || cleanRole === 'call_executive') && isOnline) {
            alert('Please turn off online status or go offline before logging out.');
            return;
        }
        localStorage.removeItem('crm_token');
        localStorage.removeItem('crm_user');
        // If there was a setUser state in App.js passed down, we'd call it, 
        // but a simple refresh or navigate to / will usually trigger the auth check in App.js
        window.location.href = '/';
    };

    if (loading) return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="glass-card" style={{ padding: '30px', textAlign: 'center' }}>
                <Loader className="spin" size={24} color="#6366f1" />
                <p style={{ marginTop: '10px' }}>Loading Profile...</p>
            </div>
        </div>
    );

    if (!profileData) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }} className="fade-in">
            <div className="glass-card fade-in" style={{
                width: '100%',
                maxWidth: '400px',
                padding: '30px',
                background: 'white',
                borderRadius: '24px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                position: 'relative'
            }}>
                {/* Close Button */}
                <button
                    onClick={() => navigate('/dashboard', { replace: true })}
                    style={{
                        position: 'absolute',
                        right: '20px',
                        top: '20px',
                        background: '#f1f5f9',
                        border: 'none',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: '#64748b'
                    }}
                >
                    <X size={18} />
                </button>

                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                        borderRadius: '30px',
                        margin: '0 auto 20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '2.5rem',
                        fontWeight: '800',
                        boxShadow: '0 10px 25px rgba(99, 102, 241, 0.2)'
                    }}>
                        {profileData.EmployeeName?.charAt(0)}
                    </div>

                    <h2 style={{ fontSize: '1.5rem', color: '#1e293b', marginBottom: '4px' }}>{profileData.EmployeeName}</h2>
                    <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        color: '#6366f1',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        marginBottom: '30px'
                    }}>
                        {profileData.Role}
                    </span>
                </div>

                <div style={{ display: 'grid', gap: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '12px', color: '#6366f1' }}>
                            <IdCard size={20} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Employee ID</p>
                            <p style={{ fontWeight: '600', color: '#1e293b' }}>{profileData.EmployeeID}</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '12px', color: '#6366f1' }}>
                            <Mail size={20} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Email Address</p>
                            <p style={{ fontWeight: '600', color: '#1e293b', fontSize: '0.9rem' }}>{profileData.Email}</p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    style={{
                        marginTop: '40px',
                        width: '100%',
                        padding: '12px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        transition: 'opacity 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
                    onMouseOut={e => e.currentTarget.style.opacity = '1'}
                >
                    <LogOut size={18} /> Logout
                </button>
            </div>
        </div>
    );
};

export default Profile;
