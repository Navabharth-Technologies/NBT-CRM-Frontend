import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, AlertCircle, Phone, Mail, Building, MapPin, Calendar, Clock, FileText, CheckCircle2 } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ManageLead = ({ user }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showNotesModal, setShowNotesModal] = useState(false);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchLead = async () => {
            try {
                const res = await fetch(`${API_URL}/api/leads/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
                });
                if (!res.ok) throw new Error('Lead not found');
                const data = await res.json();
                setLead(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchLead();
    }, [id]);

    const handleAttendMeeting = async () => {
        setSubmitting(true);
        try {
            const res = await fetch(`${API_URL}/api/leads/${id}/attend-meeting`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: JSON.stringify({ notes })
            });
            if (!res.ok) throw new Error('Failed to update status');

            setLead(prev => ({ ...prev, Status: 'Meeting Attended' }));
            setShowNotesModal(false);
            alert('Meeting marked as attended successfully.');
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}><Loader size={40} style={{ animation: 'spin 1s linear infinite', color: '#6366f1' }} /></div>;
    if (error || !lead) return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
            <AlertCircle size={48} color="#ef4444" />
            <p>{error || 'Lead not found'}</p>
            <button className="btn-primary" onClick={() => navigate('/leads/interested')}>Back to list</button>
        </div>
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Lead Management Action" />

            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', flex: 1, overflowY: 'auto' }}>
                <header style={{ marginBottom: '30px' }}>
                    <button onClick={() => navigate('/leads/interested')} style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                        <AlertCircle size={18} /> Back to Interested Leads
                    </button>
                    <h1 style={{ marginTop: '20px' }}>Manage Lead Record</h1>
                </header>

                <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', padding: '40px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <h3 style={{ color: '#6366f1', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>Personal Information</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Building size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Full Name</p><p style={{ fontWeight: '600' }}>{lead.FullName}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Phone size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Phone</p><p style={{ fontWeight: '600' }}>{lead.Phone || '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Mail size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Email</p><p style={{ fontWeight: '600' }}>{lead.Email || '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><MapPin size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Address</p><p style={{ fontWeight: '600' }}>{lead.Address || '—'}</p></div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <h3 style={{ color: '#6366f1', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>Requirement Details</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><FileText size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Service Interested</p><p style={{ fontWeight: '600' }}>{lead.ServiceInterested || '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Calendar size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Follow-up Date</p><p style={{ fontWeight: '600' }}>{lead.FollowupDate ? new Date(lead.FollowupDate).toLocaleDateString() : '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Clock size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Preferred Time</p><p style={{ fontWeight: '600' }}>{lead.FollowupTime || '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Calendar size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Meeting Date</p><p style={{ fontWeight: '600' }}>{lead.MeetingDate ? new Date(lead.MeetingDate).toLocaleDateString() : '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Clock size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Meeting Time</p><p style={{ fontWeight: '600' }}>{lead.MeetingTime || '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><CheckCircle2 size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Current Status</p><span style={{ padding: '4px 12px', background: '#6366f11a', color: '#6366f1', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700' }}>{lead.Status}</span></div>
                        </div>
                    </div>

                    <div style={{ gridColumn: 'span 2', marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '30px' }}>
                        <h3 style={{ color: '#6366f1', marginBottom: '15px' }}>Notes History</h3>
                        <p style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', color: '#64748b', fontSize: '0.9rem', lineHeight: '1.6' }}>{lead.CallNote || 'No notes recorded for this lead yet.'}</p>
                    </div>

                    <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                        <button
                            onClick={() => setShowNotesModal(true)}
                            disabled={lead.Status === 'Meeting Attended'}
                            style={{
                                padding: '16px 40px',
                                background: lead.Status === 'Meeting Attended' ? '#10b981' : '#6366f1',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '1.1rem',
                                fontWeight: '700',
                                cursor: lead.Status === 'Meeting Attended' ? 'default' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                boxShadow: '0 10px 20px rgba(99, 102, 241, 0.2)'
                            }}
                        >
                            {lead.Status === 'Meeting Attended' ? '✓ Meeting Attended' : 'Attend Meeting'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Notes Modal */}
            {showNotesModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setShowNotesModal(false)}>
                    <div style={{ background: 'white', width: '500px', borderRadius: '20px', padding: '30px' }} onClick={e => e.stopPropagation()}>
                        <h2>Record Meeting Notes</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>Enter the details of the meeting before marking it as attended.</p>
                        <textarea
                            className="input-field"
                            style={{ height: '150px', resize: 'none', marginBottom: '20px', padding: '15px' }}
                            placeholder="Type meeting summary here..."
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                        ></textarea>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <button className="btn-primary" style={{ flex: 1 }} onClick={handleAttendMeeting} disabled={submitting}>
                                {submitting ? 'Updating...' : 'Submit & Mark Attended'}
                            </button>
                            <button style={{ flex: 1, background: '#f1f5f9', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }} onClick={() => setShowNotesModal(false)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageLead;
