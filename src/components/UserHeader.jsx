<<<<<<< HEAD
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserHeader = ({ user, title }) => {
    const navigate = useNavigate();

    return (
        <header style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid rgba(0,0,0,0.05)', background: 'white' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>{title || 'Overview'}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <Bell size={20} color="#94a3b8" style={{ cursor: 'pointer' }} />
=======
import { Bell, BellOff, Check, ChevronRight, LogOut, User, Settings, Trash2, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const UserHeader = ({ user, title, onLogout }) => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [toast, setToast] = useState(null);
    const dropdownRef = useRef(null);

    const fetchNotifications = async () => {
        try {
            const res = await fetch(`${API_URL}/api/notifications`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                const data = await res.json();
                const unread = data.filter(n => !n.IsRead);
                
                // If there's a new unread notification, show toast
                if (unread.length > unreadCount) {
                    const latest = unread[0];
                    setToast(latest.Message);
                    setTimeout(() => setToast(null), 5000);
                }
                
                setNotifications(data);
                setUnreadCount(unread.length);
            }
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // Poll for notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAsRead = async (id) => {
        try {
            const res = await fetch(`${API_URL}/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => n.NotificationID === id ? { ...n, IsRead: true } : n));
                setUnreadCount(prev => Math.max(0, prev - 1));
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
                const deletedNotif = notifications.find(n => n.NotificationID === id);
                if (deletedNotif && !deletedNotif.IsRead) {
                    setUnreadCount(prev => Math.max(0, prev - 1));
                }
                setNotifications(prev => prev.filter(n => n.NotificationID !== id));
            }
        } catch (err) {
            console.error('Failed to delete notification:', err);
        }
    };

    const markAllAsRead = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/notifications/read-all`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, IsRead: true })));
                setUnreadCount(0);
            }
        } catch (err) {
            console.error('Failed to mark all as read:', err);
        } finally {
            setLoading(false);
        }
    };


    return (
        <header style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid rgba(0,0,0,0.05)', background: 'white', position: 'relative', zIndex: 100 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>{title || 'Overview'}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                
                <div style={{ position: 'relative' }} ref={dropdownRef}>
                    <div 
                        style={{ position: 'relative', cursor: 'pointer', padding: '8px', borderRadius: '10px', transition: '0.2s', background: showNotifications ? '#f1f5f9' : 'transparent' }}
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <Bell size={22} color={unreadCount > 0 ? "var(--primary)" : "#94a3b8"} />
                        {unreadCount > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                background: '#ef4444',
                                color: 'white',
                                borderRadius: '50%',
                                width: '18px',
                                height: '18px',
                                fontSize: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '2px solid white',
                                fontWeight: 'bold'
                            }}>
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </div>

                    {showNotifications && (
                        <div style={{
                            position: 'absolute',
                            top: '50px',
                            right: '0',
                            width: '320px',
                            background: 'white',
                            borderRadius: '16px',
                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                            border: '1px solid #f1f5f9',
                            overflow: 'hidden',
                            animation: 'slideIn 0.2s ease-out'
                        }}>
                            <div style={{ padding: '15px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700' }}>Notifications</h4>
                                {unreadCount > 0 && (
                                    <button 
                                        onClick={markAllAsRead}
                                        disabled={loading}
                                        style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer', padding: 0 }}
                                    >
                                        {loading ? <Loader size={12} className="spin" /> : 'Mark all as read'}
                                    </button>
                                )}
                            </div>
                            
                            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                {notifications.length > 0 ? (
                                    notifications.map((n) => (
                                        <div 
                                            key={n.NotificationID} 
                                            style={{ 
                                                padding: '15px 20px', 
                                                borderBottom: '1px solid #f8fafc', 
                                                background: n.IsRead ? 'transparent' : 'rgba(99, 102, 241, 0.03)',
                                                position: 'relative',
                                                transition: '0.2s',
                                                cursor: 'pointer'
                                            }}
                                            onClick={() => {
                                                if (!n.IsRead) markAsRead(n.NotificationID);
                                                if (n.LeadID) {
                                                    navigate(`/leads/${n.LeadID}`);
                                                    setShowNotifications(false);
                                                }
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = n.IsRead ? '#f8fafc' : 'rgba(99, 102, 241, 0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = n.IsRead ? 'transparent' : 'rgba(99, 102, 241, 0.03)'}
                                        >
                                            {!n.IsRead && (
                                                <div style={{ position: 'absolute', left: '8px', top: '22px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                                            )}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                                                <p style={{ margin: 0, fontSize: '0.85rem', color: n.IsRead ? '#64748b' : '#1e293b', lineHeight: '1.4', fontWeight: n.IsRead ? '400' : '500', flex: 1 }}>
                                                    {n.Message}
                                                </p>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    {!n.IsRead && (
                                                        <div 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                markAsRead(n.NotificationID);
                                                            }}
                                                            style={{ background: '#f1f5f9', border: 'none', borderRadius: '6px', padding: '4px', cursor: 'pointer', height: '24px', width: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                            title="Mark as read"
                                                        >
                                                            <Check size={14} color="var(--primary)" />
                                                        </div>
                                                    )}
                                                    <div 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            deleteNotification(n.NotificationID);
                                                        }}
                                                        style={{ background: '#fee2e2', border: 'none', borderRadius: '6px', padding: '4px', cursor: 'pointer', height: '24px', width: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={14} color="#ef4444" />
                                                    </div>
                                                </div>
                                            </div>
                                            <p style={{ margin: '8px 0 0 0', fontSize: '0.7rem', color: '#94a3b8' }}>
                                                {new Date(n.CreatedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                                        <BellOff size={32} color="#cbd5e1" style={{ marginBottom: '10px' }} />
                                        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.85rem' }}>No notifications yet</p>
                                    </div>
                                )}
                            </div>
                            {notifications.length > 0 && (
                                <div 
                                    style={{ padding: '12px', borderTop: '1px solid #f1f5f9', textAlign: 'center', background: '#f8fafc', cursor: 'pointer' }}
                                    onClick={() => {
                                        navigate('/notifications');
                                        setShowNotifications(false);
                                    }}
                                >
                                    <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '600', color: 'var(--primary)' }}>View all notifications</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

>>>>>>> 9d58e681cbd3a8e69bab6cd436b91b63f5f15e20
                <div
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                    onClick={() => navigate('/profile')}
                >
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: '700', fontSize: '0.9rem', color: '#1e293b' }}>{user.name || user.EmployeeName}</p>
                        <p style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' }}>{user.role}</p>
                    </div>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)'
                    }}>
                        {(user.name || user.EmployeeName)?.charAt(0)}
                    </div>
                </div>
            </div>
<<<<<<< HEAD
=======

            {/* Toast Notification Pop-up */}
            {toast && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    background: 'white',
                    padding: '16px 24px',
                    borderRadius: '12px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    borderLeft: '4px solid var(--primary)',
                    zIndex: 2000,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    animation: 'slideInRight 0.3s ease-out',
                    maxWidth: '400px'
                }}>
                    <Bell size={20} color="var(--primary)" />
                    <div>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#1e293b' }}>New Update</p>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{toast}</p>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(50px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
>>>>>>> 9d58e681cbd3a8e69bab6cd436b91b63f5f15e20
        </header>
    );
};

export default UserHeader;
