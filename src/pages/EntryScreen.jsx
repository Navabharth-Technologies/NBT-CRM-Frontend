import { useNavigate } from 'react-router-dom';
import { Phone, Users, UserCheck, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const roles = [
    { id: 'call_executive', title: 'Call Executive', icon: <Phone size={40} />, color: '#6366f1' },
    { id: 'field_marketing', title: 'Field Marketing', icon: <Users size={40} />, color: '#ec4899' },
    { id: 'field_executive', title: 'Field Executive', icon: <UserCheck size={40} />, color: '#10b981' },
    { id: 'admin', title: 'Admin', icon: <ShieldCheck size={40} />, color: '#f59e0b' },
];

const EntryScreen = ({ onSelectRole }) => {
    const navigate = useNavigate();

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '24px', padding: '40px' }}>
            <div style={{ width: '100%', textAlign: 'center', marginBottom: '20px' }} className="fade-in">
                <h1 style={{ fontSize: '3rem', marginBottom: '10px' }}>CRM <span style={{ color: '#6366f1' }}>Lead Hub</span></h1>
                <p style={{ color: '#94a3b8' }}>Select your role to access the dashboard</p>
            </div>
            {roles.map((role, i) => (
                <motion.div
                    key={role.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => { onSelectRole(role.id); navigate('/login'); }}
                    className="glass-card"
                    style={{ width: '240px', height: '240px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s', borderTop: `4px solid ${role.color}` }}
                >
                    <div style={{ color: role.color, marginBottom: '20px' }}>{role.icon}</div>
                    <h3 style={{ fontSize: '1.2rem' }}>{role.title}</h3>
                </motion.div>
            ))}
        </div>
    );
};

export default EntryScreen;
