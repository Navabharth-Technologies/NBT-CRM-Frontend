import { Bell, BellOff, Check, ChevronRight, LogOut, User, Settings, Trash2, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import logo from '../assets/logo.png';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const UserHeader = ({ user, title, onLogout }) => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [toast, setToast] = useState(null);
    const dropdownRef = useRef(null);

    const fetchNotifications = async () => {
        if (user?.role === 'Call Executive') return;
        try {
            const res = await fetch(`${API_URL}/api/notifications`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                const data = await res.json();
                const unread = data.filter(n => !n.IsRead);

                // Toast logic: Only show pop-up once per unique notification ID
                if (unread.length > 0) {
                    const latest = unread[0];
                    const shownToasts = JSON.parse(localStorage.getItem('shown_toasts') || '[]');

                    if (!shownToasts.includes(latest.NotificationID)) {
                        setToast(latest.Message);
                        // Store the ID so we don't toast it again on other pages
                        shownToasts.push(latest.NotificationID);
                        if (shownToasts.length > 50) shownToasts.shift(); // Keep list small
                        localStorage.setItem('shown_toasts', JSON.stringify(shownToasts));

                        setTimeout(() => setToast(null), 5000);
                    }
                }

                setNotifications(data);
                setUnreadCount(unread.length);
            }
        } catch (err) {
            // console.error('Failed to fetch notifications:', err);
        }
    };

    useEffect(() => {
        if (user?.role !== 'Call Executive') {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [unreadCount, user?.role]);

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
        <header style={{ height: '75px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid #f1f5f9', background: 'white', position: 'relative', zIndex: 100 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <img src={logo} alt="Navabharath Logo" style={{ height: '70px', objectFit: 'contain' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', margin: 0 }}>{title || 'Overview'}</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

                {user?.role !== 'Call Executive' && (
                    <div style={{ position: 'relative' }} ref={dropdownRef}>
                        <div
                            style={{ position: 'relative', cursor: 'pointer', padding: '8px', borderRadius: '10px', transition: '0.2s', background: 'transparent' }}
                            onClick={() => navigate('/notifications')}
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
                    </div>
                )}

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
            {toast && user?.role !== 'Call Executive' && (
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
