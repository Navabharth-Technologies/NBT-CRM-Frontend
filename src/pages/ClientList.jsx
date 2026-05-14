import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, Search, Calendar, CheckCircle2, User, ArrowLeft, Building, Mail, Phone } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import { stripEmojis } from '../utils/stringUtils';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const ClientList = ({ user }) => {
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const res = await fetch(`${API_URL}/api/leads/status/Paid`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token')}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setClients(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchClients();
    }, []);

    const filteredClients = clients.filter(c =>
        c.FullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.CompanyName && c.CompanyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        c.Phone.includes(searchTerm)
    );

    if (loading) return <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader size={40} className="spin" color="#6366f1" /></div>;

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title="Client Management" />

            <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', flex: 1, width: '100%' }}>
                <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                        <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '700', marginBottom: '10px' }}><ArrowLeft size={18} /> Back to Dashboard</button>
                        <h1 style={{ fontSize: '2.5rem', color: '#1e293b', margin: 0 }}>Client List</h1>
                        <p style={{ color: '#64748b', marginTop: '5px' }}>Manage all successfully converted and partially paid leads (Clients).</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ padding: '12px 24px', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'inline-block' }}>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>Total Clients</p>
                            <h2 style={{ color: '#10b981', margin: 0 }}>{clients.length}</h2>
                        </div>
                    </div>
                </header>

                <div className="glass-card" style={{ padding: '24px', marginBottom: '30px' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            className="input-field"
                            style={{ paddingLeft: '45px' }}
                            placeholder="Search by name, company, or phone..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(stripEmojis(e.target.value))}
                        />
                    </div>
                </div>

                <div className="table-container" style={{ overflowX: 'auto', background: 'white', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #e2e8f0' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                                <th style={{ padding: '16px 24px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>Client</th>
                                <th style={{ padding: '16px 24px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>Contact</th>
                                <th style={{ padding: '16px 24px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>Joined</th>
                                <th style={{ padding: '16px 24px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>Status</th>
                                <th style={{ padding: '16px 24px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map(client => (
                                <tr key={client.LeadID} className="table-row" style={{ borderBottom: '1px solid #f1f5f9', transition: '0.2s' }}>
                                    <td style={{ padding: '20px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', background: '#e0e7ff', color: '#4f46e5', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}>
                                                {client.FullName.charAt(0)}
                                            </div>
                                            <div>
                                                <p style={{ margin: 0, fontWeight: '700', color: '#1e293b' }}>{client.FullName}</p>
                                                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Building size={12} /> {client.CompanyName || 'No Company'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                                            <Mail size={14} color="#94a3b8" /> {client.Email || 'No Email'}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Phone size={14} color="#94a3b8" /> {client.Phone}
                                        </p>
                                    </td>
                                    <td style={{ padding: '20px 24px', color: '#475569', fontSize: '0.9rem' }}>
                                        {new Date(client.UpdatedAt).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <span style={{
                                            padding: '6px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: '700',
                                            background: client.Status === 'Paid' ? '#dcfce7' : '#fef9c3',
                                            color: client.Status === 'Paid' ? '#166534' : '#854d0e',
                                            display: 'inline-block'
                                        }}>
                                            {client.Status === 'Paid' ? 'PAID CLIENT' : 'CLIENT (DUE)'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            <button onClick={() => navigate(`/leads/${client.LeadID}`)} className="action-btn secondary" style={{ padding: '8px 16px' }}>Profile</button>
                                            <button onClick={() => navigate(`/leads/manage/${client.LeadID}`)} className="action-btn primary" style={{ padding: '8px 16px' }}>Manage</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredClients.length === 0 && (
                    <div style={{ padding: '100px', textAlign: 'center', color: '#94a3b8' }}>
                        <CheckCircle2 size={40} style={{ marginBottom: '20px', opacity: 0.3 }} />
                        <p>No paid clients found matching your search.</p>
                    </div>
                )}
            </div>

            <style>{`
                .glass-card { background: white; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); border: 1px solid #e2e8f0; transition: 0.3s; }
                .table-row:hover { background: #f8fafc; }
                .table-container { animation: fadeUp 0.4s ease-out forwards; }
                @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .input-field { width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; font-size: 0.95rem; transition: 0.3s; }
                .input-field:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 4px rgba(99,102,241,0.1); }
                .action-btn { padding: 10px; border-radius: 10px; font-weight: 700; cursor: pointer; transition: 0.2s; font-size: 0.85rem; border: none; }
                .action-btn.primary { background: #6366f1; color: white; }
                .action-btn.primary:hover { background: #4f46e5; }
                .action-btn.secondary { background: #f1f5f9; color: #475569; }
                .action-btn.secondary:hover { background: #e2e8f0; }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default ClientList;
