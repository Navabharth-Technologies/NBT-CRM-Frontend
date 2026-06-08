import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader, Search, User, ArrowLeft, Mail, Phone, Briefcase, Calendar, Shield, MessageSquare } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import { stripEmojis } from '../utils/stringUtils';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const EmployeeList = ({ user, type }) => {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const roleName = type === 'field' ? 'Field Executive' : 'Call Executive';
    const displayTitle = type === 'field' ? 'Field Executive List' : 'Call Executive List';

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const res = await fetch(`${API_URL}/api/users?role=${roleName}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token')}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setEmployees(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchEmployees();
    }, [roleName]);

    const filtered = employees.filter(e =>
        e.EmployeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.EmployeeID.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (e.Email && e.Email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (loading) return <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader size={40} className="spin" color="#6366f1" /></div>;

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title={displayTitle} />

            <div className="page-main-container" style={{ maxWidth: '100%', boxSizing: 'border-box', flex: 1, width: '100%' }}>
                <header className="responsive-header">
                    <div>
                        <button onClick={() => navigate('/dashboard')} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '15px', width: 'fit-content' }}><ArrowLeft size={18} /> Back to Dashboard</button>
                        <h1 style={{ fontSize: '2.5rem', color: '#1e293b', margin: 0, borderLeft: '6px solid #6366f1', paddingLeft: '20px' }} className="responsive-h1">{displayTitle}</h1>
                        <p style={{ color: '#64748b', marginTop: '5px', paddingLeft: '26px' }} className="responsive-subtitle">Managing and monitoring all registered {roleName}s.</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ padding: '12px 24px', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'inline-block' }}>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>Total Staff</p>
                            <h2 style={{ color: '#6366f1', margin: 0 }}>{employees.length}</h2>
                        </div>
                    </div>
                </header>

                <div className="responsive-filter-bar" style={{ marginBottom: '30px' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            className="search-input"
                            style={{ width: '100%', boxSizing: 'border-box' }}
                            placeholder="Search by name, employee ID, or email..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(stripEmojis(e.target.value))}
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '25px', width: '100%' }}>
                    {filtered.map(emp => (
                        <div 
                            key={emp.UserID} 
                            className="glass-card emp-card" 
                            style={{ 
                                padding: '30px', 
                                position: 'relative', 
                                overflow: 'hidden', 
                                cursor: user?.role === 'Admin' ? 'pointer' : 'default' 
                            }} 
                            onClick={() => user?.role === 'Admin' && navigate(`/admin/operations/${emp.UserID}`)}
                        >
                            <div style={{
                                position: 'absolute', top: 0, right: 0, padding: '10px 20px',
                                background: '#f1f5f9',
                                color: '#475569',
                                borderRadius: '0 0 0 16px', fontSize: '0.7rem', fontWeight: '800'
                            }}>
                                ID: {emp.EmployeeID}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                                <div style={{
                                    width: '50px',
                                    height: '50px',
                                    background: type === 'field' ? '#10b981' : '#6366f1',
                                    borderRadius: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontSize: '1.2rem',
                                    fontWeight: '700',
                                    flexShrink: 0
                                }}>
                                    {emp.EmployeeName.charAt(0)}
                                </div>
                                 <div>
                                     <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>{emp.EmployeeName}</h3>
                                     <p style={{ margin: 0, fontSize: '0.85rem', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '800' }}>
                                         <Shield size={14} /> {emp.Role}
                                     </p>
                                 </div>
                             </div>

                             <div style={{ display: 'grid', gap: '12px', marginBottom: '10px' }}>
                                 <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#1e293b', fontSize: '0.9rem', fontWeight: '800', wordBreak: 'break-word' }}>
                                     <Mail size={16} color="#94a3b8" style={{ flexShrink: 0 }} /> {emp.Email || 'No Email Registered'}
                                 </div>
                                 <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#1e293b', fontSize: '0.9rem', fontWeight: '800' }}>
                                     <Phone size={16} color="#94a3b8" style={{ flexShrink: 0 }} /> {emp.ContactNumber || 'No Contact Number'}
                                 </div>
                                 <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#1e293b', fontSize: '0.9rem', fontWeight: '800' }}>
                                     <Calendar size={16} color="#94a3b8" style={{ flexShrink: 0 }} /> Joined: {new Date(emp.CreatedAt).toLocaleDateString('en-GB')}
                                 </div>
                             </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        window.dispatchEvent(new CustomEvent('open_chat', { detail: emp }));
                                    }}
                                    style={{
                                        flex: 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        padding: '10px',
                                        background: 'rgba(99,102,241,0.1)',
                                        color: '#6366f1',
                                        border: '1px solid rgba(99,102,241,0.2)',
                                        borderRadius: '10px',
                                        fontWeight: '700',
                                        fontSize: '0.85rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <MessageSquare size={16} /> Chat
                                </button>
                            </div>

                            {user?.role === 'Admin' && (
                                <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#6366f1', fontWeight: '700' }}>View Performance & Tracking →</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div style={{ padding: '100px', textAlign: 'center', color: '#94a3b8' }}>
                        <User size={40} style={{ marginBottom: '20px', opacity: 0.3 }} />
                        <p>No employees found matching your search.</p>
                    </div>
                )}
            </div>

            <style>{`
                .glass-card { background: white; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); border: 1px solid #e2e8f0; transition: 0.3s; }
                .emp-card:hover { transform: translateY(-5px); box-shadow: 0 12px 30px rgba(0,0,0,0.08); border-color: #6366f1; }
                .input-field { width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; font-size: 0.95rem; transition: 0.3s; }
                .input-field:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 4px rgba(99,102,241,0.1); }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default EmployeeList;
