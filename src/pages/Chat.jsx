import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, Search, MessageSquare, User, ArrowLeft, Shield, Clock } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import { stripEmojis } from '../utils/stringUtils';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const Chat = ({ user }) => {
    const navigate = useNavigate();
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchContacts = async () => {
            try {
                const res = await fetch(`${API_URL}/api/chat/contacts`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token')}` }
                });
                if (res.ok) setContacts(await res.json());
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchContacts();
    }, []);

    const currentUserId = user?.id || user?.UserID;
    const currentUserEmail = user?.email || user?.Email;

    const filtered = contacts.filter(c => {
        if (currentUserId && String(c.UserID) === String(currentUserId)) return false;
        if (currentUserEmail && c.Email && c.Email.toLowerCase() === currentUserEmail.toLowerCase()) return false;

        return c.EmployeeName.toLowerCase().includes(search.toLowerCase()) ||
               c.Role.toLowerCase().includes(search.toLowerCase());
    });

    const openChat = (contact) => {
        window.dispatchEvent(new CustomEvent('open_chat', { detail: contact }));
    };

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title="Internal Communications" />

            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', width: '100%', flex: 1 }}>
                <button 
                    onClick={() => navigate('/dashboard')} 
                    className="btn-secondary" 
                    style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', width: 'fit-content' }}
                >
                    <ArrowLeft size={18} /> Back to Dashboard
                </button>
                <header style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                        <div style={{ padding: '10px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: '#6366f1' }}>
                            <MessageSquare size={24} />
                        </div>
                        <h1 style={{ fontSize: '2rem', margin: 0 }}>Internal Chat</h1>
                    </div>
                    <p style={{ color: '#64748b' }}>Connect with your team members instantly. Messages are secure and role-restricted.</p>
                </header>

                <div style={{ marginBottom: '24px' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search colleagues to start a chat..."
                            value={search}
                            onChange={e => setSearch(stripEmojis(e.target.value))}
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {loading ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px' }}>
                            <Loader size={30} className="spin" color="#6366f1" />
                            <p style={{ marginTop: '10px', color: '#94a3b8' }}>Loading your contacts...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px', background: 'white', borderRadius: '16px' }}>
                            <User size={40} style={{ opacity: 0.1, marginBottom: '15px' }} />
                            <p style={{ color: '#94a3b8' }}>No reachable contacts found.</p>
                        </div>
                    ) : (
                        filtered.map(contact => (
                            <div
                                key={contact.UserID}
                                className="glass-card contact-card"
                                style={{
                                    padding: '20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '15px',
                                    cursor: 'pointer',
                                    transition: '0.2s',
                                    background: 'white'
                                }}
                                onClick={() => openChat(contact)}
                            >
                                <div style={{ position: 'relative' }}>
                                    <div style={{ width: '50px', height: '50px', background: '#6366f11a', color: '#6366f1', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                        {contact.EmployeeName.charAt(0)}
                                    </div>
                                    {contact.IsOnline && <div style={{ position: 'absolute', bottom: -2, right: -2, width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', border: '3px solid white' }} />}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{contact.EmployeeName}</h4>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                                        <Shield size={12} /> {contact.Role}
                                    </div>
                                </div>
                                <div style={{ padding: '8px', background: '#f1f5f9', borderRadius: '8px', color: '#6366f1' }}>
                                    <MessageSquare size={16} />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <style>{`
                .contact-card:hover { transform: translateY(-3px); border-color: #6366f1; box-shadow: 0 8px 25px rgba(99, 102, 241, 0.1); }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default Chat;
