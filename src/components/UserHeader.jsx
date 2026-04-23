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

                if (unread.length > unreadCount) {
                    const latest = unread[0];
                    setToast(latest.Message);
                    setTimeout(() => setToast(null), 5000);
                }

                setNotifications(data);
                setUnreadCount(unread.length);
            }
        } catch (err) {
            // console.error('Failed to fetch notifications:', err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [unreadCount]);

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

    return (
        <header style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid #f1f5f9', background: 'white', position: 'relative', zIndex: 100 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>{title || 'Overview'}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

                <div style={{ position: 'relative' }} ref={dropdownRef}>
                    <div
                        style={{ position: 'relative', cursor: 'pointer', padding: '8px', borderRadius: '10px', transition: '0.2s', background: showNotifications ? '#f1f5f9' : 'transparent' }}
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <Bell size={22} color={unreadCount > 0 ? "#6366f1" : "#94a3b8"} />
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
                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                            border: '1px solid #f1f5f9',
                            overflow: 'hidden'
                        }}>
                            <div style={{ padding: '15px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700' }}>Notifications</h4>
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
                                                cursor: 'pointer'
                                            }}
                                            onClick={() => {
                                                if (!n.IsRead) markAsRead(n.NotificationID);
                                                if (n.LeadID) {
                                                    navigate(`/leads/${n.LeadID}`);
                                                    setShowNotifications(false);
                                                }
                                            }}
                                        >
                                            <p style={{ margin: 0, fontSize: '0.85rem', color: n.IsRead ? '#64748b' : '#1e293b', fontWeight: n.IsRead ? '400' : '500' }}>
                                                {n.Message}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                                        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.85rem' }}>No notifications yet</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        padding: '6px 12px',
                        borderRadius: '12px',
                        transition: '0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => navigate('/profile')}
                >
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: '700', fontSize: '0.9rem', color: '#1e293b', margin: 0, lineHeight: 1 }}>{user.EmployeeName}</p>
                        <p style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', margin: '4px 0 0 0', letterSpacing: '0.5px' }}>{user.role}</p>
                    </div>
                    <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #6366f1, #818cf8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: '0 4px 10px rgba(99, 102, 241, 0.2)',
                        border: '2px solid white'
                    }}>
                        <User size={20} />
                    </div>
                </div>
            </div>

            {/* Notification Toast */}
            {toast && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    background: 'white',
                    padding: '16px 24px',
                    borderRadius: '12px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    borderLeft: '4px solid #6366f1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    zIndex: 2000,
                    animation: 'slideIn 0.3s ease-out'
                }}>
                    <div style={{ background: '#6366f110', padding: '8px', borderRadius: '8px', color: '#6366f1' }}>
                        <Bell size={20} />
                    </div>
                    <div>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: '500' }}>New Notification</p>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#1e293b', fontWeight: '600' }}>{toast}</p>
                    </div>
                    <Check size={18} color="#10b981" style={{ marginLeft: '10px' }} />
                </div>
            )}
            
            <style>{`
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `}</style>
        </header>
    );
};

export default UserHeader;
