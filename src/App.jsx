import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import EntryScreen from './pages/EntryScreen';
import LoginScreen from './pages/LoginScreen';
import Dashboard from './pages/Dashboard';
import LeadForm from './pages/LeadForm';
import LeadList from './pages/LeadList';
import LeadDetail from './pages/LeadDetail';
import AdminPanel from './pages/AdminPanel';
import ResetPassword from './pages/ResetPassword';
<<<<<<< HEAD
import Profile from './pages/Profile';
=======
import InterestedLeads from './pages/InterestedLeads';
import ManageLead from './pages/ManageLead';
>>>>>>> f536cc1 (Implemented Field Marketing Lead Generated workflow, Lead assignment, and meeting management)

// Load persisted session
const savedUser = (() => {
    try { return JSON.parse(localStorage.getItem('crm_user')); } catch { return null; }
})();

function App() {
    const [user, setUser] = useState(savedUser);
    const [selectedRole, setSelectedRole] = useState(null);

    const handleLogin = (userData) => {
        setUser(userData);
    };

    const handleLevelUp = (updatedUser) => {
        setUser(updatedUser);
    };

    const handleLogout = () => {
        localStorage.removeItem('crm_token');
        localStorage.removeItem('crm_user');
        setUser(null);
        setSelectedRole(null);
    };

    const ProtectedRoute = ({ element }) => {
        if (!user) return <Navigate to="/" replace />;
        // Enforce password reset on first login for non-admins
        if (user.role !== 'Admin' && user.isFirstLogin) {
            return <Navigate to="/reset-password" replace />;
        }
        return element;
    };

    return (
        <Routes>
            <Route path="/" element={<EntryScreen onSelectRole={setSelectedRole} />} />
            <Route path="/login" element={<LoginScreen role={selectedRole} onLogin={handleLogin} />} />
            <Route path="/reset-password" element={user && user.isFirstLogin ? <ResetPassword user={user} onComplete={handleLevelUp} /> : <Navigate to="/dashboard" />} />

            <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard user={user} onLogout={handleLogout} />} />} />
            <Route path="/leads/new" element={<ProtectedRoute element={<LeadForm user={user} />} />} />
            <Route path="/leads" element={<ProtectedRoute element={<LeadList user={user} />} />} />
            <Route path="/leads/:id" element={<ProtectedRoute element={<LeadDetail user={user} />} />} />
            <Route path="/profile" element={<ProtectedRoute element={<Profile user={user} />} />} />
            <Route path="/admin" element={<ProtectedRoute element={<AdminPanel user={user} />} />} />
            <Route path="/leads/interested" element={<ProtectedRoute element={<InterestedLeads user={user} />} />} />
            <Route path="/leads/manage/:id" element={<ProtectedRoute element={<ManageLead user={user} />} />} />
        </Routes>
    );
}

export default App;
