import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bell, BellOff, Check, ArrowLeft, Loader, Calendar, User, Trash2 } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Notifications = ({ user }) => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchNotifications = async () => {
        try {
            const res = await fetch(`${API_URL}/api/notifications`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(data);
            }
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            const res = await fetch(`${API_URL}/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => n.NotificationID === id ? { ...n, IsRead: true } : n));
            }
        } catch (err) {
            console.error('Failed to mark notification as read:', err);
        }
    };

    const deleteNotification = async (id) => {
        try {
            const res = await fetch(`${API_URL}/api/notifications/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.filter(n => n.NotificationID !== id));
            }
        } catch (err) {
            console.error('Failed to delete notification:', err);
        }
    };

    const markAllAsRead = async () => {
        setActionLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/notifications/read-all`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, IsRead: true })));
            }
        } catch (err) {
            console.error('Failed to mark all as read:', err);
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
            <UserHeader user={user} title="All Notifications" />
            
            <main style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <button 
                        onClick={() => navigate(-1)} 
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' }}
                    >
                        <ArrowLeft size={18} /> Back
                    </button>
                    
                    {notifications.some(n => !n.IsRead) && (
                        <button 
                            onClick={markAllAsRead}
                            disabled={actionLoading}
                            style={{ background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '10px', padding: '10px 20px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)' }}
                        >
                            {actionLoading ? <Loader size={16} className="spin" /> : <Check size={16} />} Mark all as read
                        </button>
                    )}
                </div>

                <div className="glass-card" style={{ background: 'white', borderRadius: '20px', padding: '10px', minHeight: '400px' }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
                            <Loader size={40} className="spin" color="var(--primary)" />
                        </div>
                    ) : notifications.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {notifications.map((n) => (
                                <div 
                                    key={n.NotificationID}
                                    onClick={() => {
                                        if (!n.IsRead) markAsRead(n.NotificationID);
                                        if (n.LeadID) navigate(`/leads/${n.LeadID}`);
                                    }}
                                    style={{ 
                                        padding: '24px', 
                                        borderBottom: '1px solid #f1f5f9', 
                                        display: 'flex', 
                                        gap: '20px',
                                        background: n.IsRead ? 'transparent' : 'rgba(99, 102, 241, 0.02)',
                                        cursor: 'pointer',
                                        transition: '0.2s',
                                        position: 'relative'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = n.IsRead ? 'transparent' : 'rgba(99, 102, 241, 0.02)'}
                                >
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '14px',
                                        background: n.IsRead ? '#f1f5f9' : 'rgba(99, 102, 241, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}>
                                        <Bell size={24} color={n.IsRead ? '#94a3b8' : 'var(--primary)'} />
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                            <p style={{ margin: 0, fontWeight: n.IsRead ? '600' : '700', fontSize: '1rem', color: '#1e293b' }}>
                                                {n.Message}
                                            </p>
                                            {!n.IsRead && (
                                                <span style={{ background: 'var(--primary)', color: 'white', fontSize: '0.7rem', padding: '3px 10px', borderRadius: '20px', fontWeight: 'bold' }}>NEW</span>
                                            )}
                                        </div>
                                        
                                        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.8rem' }}>
                                                <Calendar size={14} />
                                                {new Date(n.CreatedAt).toLocaleDateString()} at {new Date(n.CreatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            {n.LeadID && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: '600' }}>
                                                    View Lead Details
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteNotification(n.NotificationID);
                                        }}
                                        style={{ 
                                            padding: '10px', 
                                            borderRadius: '10px', 
                                            background: '#fee2e2', 
                                            color: '#ef4444', 
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            transition: '0.2s',
                                            height: '40px',
                                            width: '40px'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = '#fecaca'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = '#fee2e2'}
                                        title="Delete Notification"
                                    >
                                        <Trash2 size={18} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '100px 20px' }}>
                            <BellOff size={60} color="#cbd5e1" style={{ marginBottom: '20px' }} />
                            <h3 style={{ color: '#1e293b', marginBottom: '10px' }}>No notifications yet</h3>
                            <p style={{ color: '#94a3b8', maxWidth: '300px', margin: '0 auto' }}>You're all caught up! New notifications will appear here when activity occurs.</p>
                        </div>
                    )}
                </div>
            </main>

            <style>{`
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default Notifications;
