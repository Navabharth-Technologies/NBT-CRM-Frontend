import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import useLocationTracker from './utils/useLocationTracker';
import EntryScreen from './pages/EntryScreen';
import LoginScreen from './pages/LoginScreen';
import Dashboard from './pages/Dashboard';
import LeadForm from './pages/LeadForm';
import LeadList from './pages/LeadList';
import LeadDetail from './pages/LeadDetail';
import AdminPanel from './pages/AdminPanel';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import InterestedLeads from './pages/InterestedLeads';
import ManageLead from './pages/ManageLead';
import MeetingFollowupLeads from './pages/MeetingFollowupLeads';
import LeadGenFollowupLeads from './pages/LeadGenFollowupLeads';
import QuotationNeededLeads from './pages/QuotationNeededLeads';
import EmployeeOperations from './pages/EmployeeOperations';
import CallFollowupManage from './pages/CallFollowupManage';
import PaymentPendingLeads from './pages/PaymentPendingLeads';
import LiveTracking from './pages/LiveTracking';
import LeadHistory from './pages/LeadHistory';
import Notifications from './pages/Notifications';

// Load persisted session
const savedUser = (() => {
    try { return JSON.parse(localStorage.getItem('crm_user')); } catch { return null; }
})();

function App() {
    const [user, setUser] = useState(savedUser);
    const [selectedRole, setSelectedRole] = useState(localStorage.getItem('selected_role'));

    const handleSetRole = (role) => {
        setSelectedRole(role);
        if (role) {
            localStorage.setItem('selected_role', role);
        } else {
            localStorage.removeItem('selected_role');
        }
    };

    // Global Location Tracking (Only for Field Executives)
    useLocationTracker(user);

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
        localStorage.removeItem('selected_role');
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
            <Route path="/" element={<EntryScreen onSelectRole={handleSetRole} />} />
            <Route path="/login" element={<LoginScreen role={selectedRole} onLogin={handleLogin} />} />
            <Route path="/reset-password" element={user && user.isFirstLogin ? <ResetPassword user={user} onComplete={handleLevelUp} /> : <Navigate to="/dashboard" />} />

            <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard user={user} onLogout={handleLogout} />} />} />
            <Route path="/leads/new" element={<ProtectedRoute element={<LeadForm user={user} />} />} />
            <Route path="/leads" element={<ProtectedRoute element={<LeadList user={user} />} />} />
            <Route path="/leads/:id" element={<ProtectedRoute element={<LeadDetail user={user} />} />} />
            <Route path="/profile" element={<ProtectedRoute element={<Profile user={user} />} />} />
            <Route path="/admin" element={<ProtectedRoute element={<AdminPanel user={user} />} />} />
            <Route path="/leads/interested" element={<ProtectedRoute element={<InterestedLeads user={user} />} />} />
            <Route path="/leads/lead-gen-followup" element={<ProtectedRoute element={<LeadGenFollowupLeads user={user} />} />} />
            <Route path="/leads/meeting-followup" element={<ProtectedRoute element={<MeetingFollowupLeads user={user} />} />} />
            <Route path="/leads/quotation-needed" element={<ProtectedRoute element={<QuotationNeededLeads user={user} />} />} />
            <Route path="/admin/operations/:id" element={<ProtectedRoute element={<EmployeeOperations user={user} />} />} />
            <Route path="/leads/payment-pending" element={<ProtectedRoute element={<PaymentPendingLeads user={user} />} />} />
            <Route path="/leads/manage/:id" element={<ProtectedRoute element={<ManageLead user={user} />} />} />
            <Route path="/leads/call-manage/:id" element={<ProtectedRoute element={<CallFollowupManage user={user} />} />} />
            <Route path="/tracking" element={<ProtectedRoute element={(user?.role === 'Admin' || user?.role === 'Field Marketing') ? <LiveTracking user={user} /> : <Navigate to="/dashboard" />} />} />
            <Route path="/admin/history" element={<ProtectedRoute element={user?.role === 'Admin' ? <LeadHistory user={user} /> : <Navigate to="/dashboard" />} />} />
            <Route path="/notifications" element={<ProtectedRoute element={<Notifications user={user} />} />} />
        </Routes>
    );
}

export default App;
