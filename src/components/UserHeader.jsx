import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserHeader = ({ user, title }) => {
    const navigate = useNavigate();

    return (
        <header style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid rgba(0,0,0,0.05)', background: 'white' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>{title || 'Overview'}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <Bell size={20} color="#94a3b8" style={{ cursor: 'pointer' }} />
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
        </header>
    );
};

export default UserHeader;
