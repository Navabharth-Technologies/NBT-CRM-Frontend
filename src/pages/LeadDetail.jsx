import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, Loader, AlertCircle, Calendar, Clock, FileText, User, Building, Phone, Mail, PlusCircle } from 'lucide-react';
import MeetingModal from '../components/MeetingModal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

import BackButton from '../components/BackButton';

const LeadDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showMeetingModal, setShowMeetingModal] = useState(false);

    const fetchLeadDetail = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/leads/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) throw new Error('Lead not found or access denied');
            const data = await res.json();
            setLead(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchLeadDetail();
    }, [fetchLeadDetail]);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                <Loader size={40} style={{ animation: 'spin 1s linear infinite', color: '#6366f1' }} />
            </div>
        );
    }

    if (error || !lead) {
        return (
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '20px' }} />
                <h3>Error Loading Lead</h3>
                <p style={{ color: '#94a3b8', margin: '15px 0' }}>{error || 'Lead not found'}</p>
                <button className="btn-primary" onClick={() => navigate('/leads')}>Back to list</button>
            </div>
        );
    }

    const steps = [
        { label: 'Created', done: !!lead.CreatedAt },
        { label: 'Interested', done: lead.Status !== 'Not Interested' && lead.Status !== 'busy' && lead.Status !== 'invalid' },
        { label: 'Meeting Scheduled', done: lead.Status === 'Meeting Scheduled' || lead.meetings?.length > 0 },
        { label: 'Quotation Sent', done: lead.Status === 'Quotation Sent' },
        { label: 'Converted', done: lead.Status === 'Converted' }
    ];

    return (
        <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }} className="fade-in">
            <BackButton to="/leads" label="Back to list" />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', marginTop: '30px' }}>
                <div>
                    <div className="glass-card" style={{ marginBottom: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
                            <div>
                                <h1 style={{ fontSize: '2.2rem' }}>{lead.FullName} <span style={{ fontSize: '1.2rem', color: '#94a3b8', fontWeight: '400', marginLeft: '10px' }}>#{lead.LeadID}</span></h1>
                                <p style={{ color: '#6366f1', fontWeight: '600', marginTop: '5px' }}>{lead.ServiceInterested}</p>
                            </div>
                            <span style={{ padding: '6px 16px', background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '700' }}>
                                {lead.Status}
                            </span>
                        </div>

                        {/* Pipeline Progress */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 20px', position: 'relative', marginBottom: '50px' }}>
                            <div style={{ position: 'absolute', top: '12px', left: '40px', right: '40px', height: '2px', background: 'rgba(255,255,255,0.05)', zIndex: 0 }}></div>
                            {steps.map((step, i) => (
                                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', zIndex: 1, position: 'relative' }}>
                                    <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: step.done ? '#10b981' : '#1e293b', border: `2px solid ${step.done ? '#10b981' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                        {step.done && <CheckCircle2 size={14} />}
                                    </div>
                                    <span style={{ fontSize: '0.8rem', fontWeight: step.done ? '600' : '400', color: step.done ? '#10b981' : '#64748b', textAlign: 'center', width: '80px' }}>{step.label}</span>
                                </div>
                            ))}
                        </div>

                        <h3><FileText size={18} style={{ verticalAlign: 'middle', marginRight: '10px' }} /> Discussion Summary</h3>
                        <p style={{ color: '#94a3b8', marginTop: '15px', lineHeight: '1.6', background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '12px' }}>
                            {lead.CallNote || 'No notes available for this lead.'}
                        </p>
                    </div>

                    <div className="glass-card">
                        <h3><Calendar size={18} style={{ verticalAlign: 'middle', marginRight: '10px' }} /> Meetings & History</h3>
                        <div style={{ marginTop: '20px' }}>
                            {lead.meetings && lead.meetings.length > 0 ? (
                                lead.meetings.map((m, i) => (
                                    <div key={i} style={{ padding: '20px', borderLeft: '3px solid #6366f1', background: 'rgba(99, 102, 241, 0.03)', borderRadius: '0 12px 12px 0', marginBottom: '15px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <span style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Clock size={14} /> {new Date(m.MeetingDate).toLocaleDateString()} at {m.MeetingTime}
                                            </span>
                                            <span style={{ fontSize: '0.8rem', background: '#6366f1', color: 'white', padding: '2px 10px', borderRadius: '10px' }}>{m.InterestLevel}</span>
                                        </div>
                                        <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{m.MeetingNotes}</p>
                                    </div>
                                ))
                            ) : (
                                <p style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>No meetings recorded yet.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="glass-card" style={{ marginBottom: '30px' }}>
                        <h3>Contact Info</h3>
                        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={infoRow}><User size={16} color="#6366f1" /> <span>{lead.FullName}</span></div>
                            <div style={infoRow}><Mail size={16} color="#6366f1" /> <span>{lead.Email || 'No email provided'}</span></div>
                            <div style={infoRow}><Phone size={16} color="#6366f1" /> <span>{lead.Phone || 'No phone provided'}</span></div>
                        </div>
                        <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid rgba(255,255,255,0.05)' }} />
                        <h3>Account</h3>
                        <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={infoRow}><Building size={16} color="#6366f1" /> <span>{lead.CompanyName || 'Independent'}</span></div>
                        </div>
                    </div>

                    <div className="glass-card">
                        <h3>Quick Actions</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
                            <button className="btn-primary" style={{ width: '100%', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => setShowMeetingModal(true)}>
                                <PlusCircle size={16} /> Record Meeting
                            </button>
                            <button className="btn-primary" style={{ width: '100%', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid #10b981', fontSize: '0.9rem' }}>Send Quotation</button>
                            <button className="btn-primary" style={{ width: '100%', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid #ef4444', fontSize: '0.9rem' }}>Mark Lost</button>
                        </div>
                    </div>
                </div>
            </div>

            {showMeetingModal && (
                <MeetingModal
                    leadId={id}
                    onClose={() => setShowMeetingModal(false)}
                    onSuccess={fetchLeadDetail}
                />
            )}
        </div>
    );
};

const infoRow = { display: 'flex', alignItems: 'center', gap: '15px', fontSize: '0.95rem' };

export default LeadDetail;
