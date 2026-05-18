import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import io from 'socket.io-client';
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
import ClientList from './pages/ClientList';
import TimeLogs from './pages/TimeLogs';
import EmployeeList from './pages/EmployeeList';
import Chat from './pages/Chat';
import ChatBox from './components/ChatBox';
import FinalizedLeads from './pages/FinalizedLeads';
import AssignedLeads from './pages/AssignedLeads';
import CallHistory from './pages/CallHistory';

// Load persisted session
const savedUser = (() => {
    try { return JSON.parse(localStorage.getItem('crm_user')); } catch { return null; }
})();

function App() {
    const [user, setUser] = useState(savedUser);
    const [selectedRole, setSelectedRole] = useState(localStorage.getItem('selected_role'));
    const [chatPartner, setChatPartner] = useState(null);

    const openChat = (partner) => {
        setChatPartner(partner);
    };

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

    useEffect(() => {
        const handleStorageUpdate = () => {
            const updated = JSON.parse(localStorage.getItem('crm_user'));
            if (updated) setUser(updated);
        };
        window.addEventListener('user_updated', handleStorageUpdate);
        return () => window.removeEventListener('user_updated', handleStorageUpdate);
    }, []);

    // Real-time Notifications
    useEffect(() => {
        if (!user) return;

        const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';
        const socket = io(API_URL);

        socket.emit('join', { userId: user.id || user.UserID, role: user.role });

        socket.off('notification');
        socket.on('notification', (data) => {
            toast.success(data.message, {
                duration: 5000,
                position: 'top-right',
                style: {
                    background: '#ffffff',
                    color: '#1e293b',
                    fontWeight: '600',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    borderRadius: '12px',
                    borderLeft: '4px solid #6366f1'
                },
                icon: '🔔'
            });
            
            // Dispatch event for real-time list updates
            window.dispatchEvent(new CustomEvent('refresh_notifications'));
        });

        return () => {
            socket.off('notification');
            socket.disconnect();
        };
    }, [user?.id, user?.UserID, user?.role]);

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
        <>
            <Toaster />
            <Routes>
                <Route path="/" element={<EntryScreen onSelectRole={handleSetRole} />} />
                <Route path="/login" element={<LoginScreen role={selectedRole} onLogin={handleLogin} />} />
                <Route path="/reset-password" element={user && user.isFirstLogin ? <ResetPassword user={user} onComplete={handleLevelUp} /> : <Navigate to="/dashboard" />} />

                <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard user={user} onLogout={handleLogout} />} />} />
                <Route path="/leads/new" element={<ProtectedRoute element={<LeadForm user={user} />} />} />
                <Route path="/leads" element={<ProtectedRoute element={<LeadList user={user} />} />} />
                <Route path="/leads/my-created" element={<ProtectedRoute element={<LeadList user={user} isMyCreated={true} />} />} />
                <Route path="/leads/:id" element={<ProtectedRoute element={<LeadDetail user={user} />} />} />
                <Route path="/profile" element={<ProtectedRoute element={<Profile user={user} />} />} />
                <Route path="/admin" element={<ProtectedRoute element={<AdminPanel user={user} />} />} />
                <Route path="/leads/interested" element={<ProtectedRoute element={<InterestedLeads user={user} />} />} />
                <Route path="/leads/lead-gen-followup" element={<ProtectedRoute element={<LeadGenFollowupLeads user={user} />} />} />
                <Route path="/leads/meeting-followup" element={<ProtectedRoute element={<MeetingFollowupLeads user={user} />} />} />
                <Route path="/leads/quotation-needed" element={<ProtectedRoute element={<QuotationNeededLeads user={user} />} />} />
                <Route path="/leads/assigned" element={<ProtectedRoute element={<AssignedLeads user={user} />} />} />
                <Route path="/admin/operations/:id" element={<ProtectedRoute element={<EmployeeOperations user={user} />} />} />
                <Route path="/leads/payment-pending" element={<ProtectedRoute element={<PaymentPendingLeads user={user} />} />} />
                <Route path="/leads/manage/:id" element={<ProtectedRoute element={<ManageLead user={user} />} />} />
                <Route path="/leads/call-manage/:id" element={<ProtectedRoute element={<CallFollowupManage user={user} />} />} />
                <Route path="/tracking" element={<ProtectedRoute element={(user?.role === 'Admin' || user?.role === 'Team Lead') ? <LiveTracking user={user} /> : <Navigate to="/dashboard" />} />} />
                <Route path="/admin/history" element={<ProtectedRoute element={user?.role === 'Admin' ? <LeadHistory user={user} /> : <Navigate to="/dashboard" />} />} />
                <Route path="/admin/clients" element={<ProtectedRoute element={(user?.role === 'Admin' || user?.role === 'Team Lead') ? <ClientList user={user} /> : <Navigate to="/dashboard" />} />} />
                <Route path="/admin/field-executives" element={<ProtectedRoute element={(user?.role === 'Admin' || user?.role === 'Team Lead') ? <EmployeeList user={user} type="field" /> : <Navigate to="/dashboard" />} />} />
                <Route path="/admin/call-executives" element={<ProtectedRoute element={(user?.role === 'Admin' || user?.role === 'Team Lead') ? <EmployeeList user={user} type="call" /> : <Navigate to="/dashboard" />} />} />
                <Route path="/admin/time-logs/:id" element={<ProtectedRoute element={(user?.role === 'Admin' || user?.role === 'Team Lead') ? <TimeLogs user={user} /> : <Navigate to="/dashboard" />} />} />
                <Route path="/chat" element={<ProtectedRoute element={<Chat user={user} />} />} />
                <Route path="/leads/finalized" element={<ProtectedRoute element={<FinalizedLeads user={user} />} />} />
                <Route path="/leads/call-history" element={<ProtectedRoute element={<CallHistory user={user} />} />} />
                <Route path="/notifications" element={<ProtectedRoute element={<Notifications user={user} />} />} />
            </Routes>
            {user && chatPartner && (
                <ChatBox
                    user={user}
                    partner={chatPartner}
                    onClose={() => setChatPartner(null)}
                />
            )}
            {/* Global Chat Listener */}
            <ChatTrigger onOpenChat={openChat} />
        </>
    );
}

// Small utility to listen for chat triggers
const ChatTrigger = ({ onOpenChat }) => {
    useEffect(() => {
        const handleOpenChat = (e) => onOpenChat(e.detail);
        window.addEventListener('open_chat', handleOpenChat);
        return () => window.removeEventListener('open_chat', handleOpenChat);
    }, [onOpenChat]);
    return null;
};

export default App;
