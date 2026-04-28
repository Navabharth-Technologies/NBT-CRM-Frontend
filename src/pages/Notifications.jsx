import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ArrowLeft, Loader, Calendar, Trash2, CheckCircle } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const Notifications = ({ user }) => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/notifications`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Failed to fetch notifications');
            const data = await res.json();
            setNotifications(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAllRead = async () => {
        try {
            const res = await fetch(`${API_URL}/api/notifications/read-all`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, IsRead: true })));
            }
        } catch (err) {
            console.error(err);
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
            console.error(err);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString() + ' at ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    const handleNotificationClick = (n) => {
        if (n.Type === 'Chat' && n.TargetID) {
            // Open chat page or trigger chatbox
            // We'll go to chat page for clarity or trigger the popup
            window.dispatchEvent(new CustomEvent('open_chat', {
                detail: { UserID: n.TargetID, EmployeeName: 'Chat Partner', Role: 'Member' }
            }));
        } else if (n.LeadID) {
            navigate(`/leads/${n.LeadID}`);
        } else if (n.Type === 'Payment') {
            navigate('/leads/payment-pending');
        }
    };

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Notifications" />

            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <button
                        onClick={() => navigate(-1)}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontWeight: '600', fontSize: '0.95rem' }}
                    >
                        <ArrowLeft size={18} /> Back
                    </button>
                    {notifications.length > 0 && (
                        <button
                            onClick={markAllRead}
                            style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: '700', fontSize: '0.9rem' }}
                        >
                            Mark all as read
                        </button>
                    )}
                </div>

                <div className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
                    {loading ? (
                        <div style={{ padding: '100px', textAlign: 'center', color: '#94a3b8' }}>
                            <Loader size={30} style={{ animation: 'spin 1s linear infinite', marginBottom: '16px' }} />
                            <p>Loading your notifications...</p>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div style={{ padding: '100px', textAlign: 'center', color: '#94a3b8' }}>
                            <Bell size={48} style={{ marginBottom: '20px', opacity: 0.2 }} />
                            <h3>No notifications yet</h3>
                            <p>We'll notify you when there's an update on your leads.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {notifications.map((n, index) => (
                                <div
                                    key={n.NotificationID}
                                    onClick={() => handleNotificationClick(n)}
                                    style={{
                                        padding: '24px 32px',
                                        borderBottom: index === notifications.length - 1 ? 'none' : '1px solid #f1f5f9',
                                        background: n.IsRead ? 'white' : 'rgba(99, 102, 241, 0.02)',
                                        display: 'flex',
                                        gap: '24px',
                                        alignItems: 'flex-start',
                                        transition: '0.2s',
                                        cursor: 'pointer'
                                    }}
                                    className="notif-row"
                                >
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        background: '#f8fafc',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: n.IsRead ? '#94a3b8' : '#6366f1',
                                        flexShrink: 0
                                    }}>
                                        <Bell size={20} />
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <h4 style={{ margin: '0 0 8px 0', fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>
                                                {n.Message}
                                            </h4>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); deleteNotification(n.NotificationID); }}
                                                style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: '4px', borderRadius: '6px' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.85rem' }}>
                                                <Calendar size={14} />
                                                {formatDate(n.CreatedAt)}
                                            </div>
                                            {n.LeadID && (
                                                <button
                                                    onClick={() => navigate(`/leads/${n.LeadID}`)}
                                                    style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', padding: 0 }}
                                                >
                                                    View Lead Details
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <style>{`
                    .notif-row:hover { background-color: #f8fafc !important; }
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                `}</style>
            </div>
        </div>
    );
};

export default Notifications;
