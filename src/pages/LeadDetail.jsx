import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, Loader, AlertCircle, Calendar, Clock, FileText, User, Building, Phone, Mail, PlusCircle } from 'lucide-react';
import MeetingModal from '../components/MeetingModal';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const LeadDetail = ({ user }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showMeetingModal, setShowMeetingModal] = useState(false);

    const fetchLead = useCallback(async () => {
        setLoading(true);
        setError('');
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
    }, [id]);

    useEffect(() => {
        fetchLead();
    }, [fetchLead]);

    const handleMeetingSuccess = () => {
        setShowMeetingModal(false);
        fetchLead();
    };

    if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}><Loader size={40} className="spin" /></div>;
    if (error || !lead) {
        return (
            <div style={{ padding: '100px', textAlign: 'center', color: '#ef4444' }}>
                <AlertCircle size={40} style={{ marginBottom: '20px' }} />
                <h3>Error Loading Lead</h3>
                <p style={{ color: '#94a3b8', margin: '15px 0' }}>{error || 'Lead not found'}</p>
                <button className="btn-primary" onClick={() => navigate('/leads')}>Back to list</button>
            </div>
        );
    }

    const getInvoiceNumbers = (breakdownStr) => {
        if (!breakdownStr) return [];
        try {
            const breakdown = JSON.parse(breakdownStr);
            if (!Array.isArray(breakdown)) return [];
            return [...new Set(breakdown.map(item => item.invoiceNumber).filter(Boolean))];
        } catch (e) {
            return [];
        }
    };

    const steps = [
        { label: 'Created', done: !!lead.CreatedAt },
        { label: 'Interested', done: lead.Status !== 'Not Interested' && lead.Status !== 'Busy' && lead.Status !== 'Invalid' },
        { label: 'Meeting Scheduled', done: lead.Status === 'Meeting Scheduled' || lead.Status === 'Meeting Done' || lead.Status === 'Meeting Attended' || lead.meetings?.length > 0 },
        { label: 'Quotation Sent', done: lead.Status === 'Quotation Sent' || lead.Status === 'Quotation' || lead.Status === 'Due Payment' || lead.Status === 'Paid' || !!lead.QuotationPDF },
        { label: 'Converted', done: lead.Status === 'Converted' || lead.Status === 'Paid' || lead.Status === 'Due Payment' }
    ];

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Lead Details" />

            <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', flex: 1, overflowY: 'auto' }} className="fade-in">
                <button onClick={() => navigate('/leads')} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', marginBottom: '30px', fontWeight: '600' }}>
                    <ChevronLeft size={20} /> Back to list
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px' }}>
                    <div>
                        <div className="glass-card" style={{ marginBottom: '30px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
                                <div>
                                    <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>{lead.FullName}</h1>
                                    <div style={{ display: 'flex', gap: '15px', color: '#64748b' }}>
                                        <div style={infoRow}><Building size={16} /> {lead.CompanyName || 'N/A'}</div>
                                        <div style={infoRow}><Mail size={16} /> {lead.Email || 'N/A'}</div>
                                        <div style={infoRow}><Phone size={16} /> {lead.Phone || 'N/A'}</div>
                                    </div>
                                </div>
                                <span style={{ 
                                    padding: '8px 20px', 
                                    background: lead.Status === 'Meeting Done' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)', 
                                    color: lead.Status === 'Meeting Done' ? '#10b981' : '#6366f1', 
                                    borderRadius: '30px', 
                                    fontWeight: '800', 
                                    fontSize: '0.9rem' 
                                }}>
                                    {lead.Status}
                                </span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '25px', background: 'rgba(99, 102, 241, 0.03)', borderRadius: '16px', marginBottom: '30px' }}>
                                {steps.map((step, i) => (
                                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', opacity: step.done ? 1 : 0.3 }}>
                                        <div style={{ width: '32px', height: '32px', background: step.done ? '#6366f1' : '#e2e8f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                            {step.done ? <CheckCircle2 size={18} /> : i + 1}
                                        </div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: step.done ? '#1e293b' : '#94a3b8' }}>{step.label}</span>
                                    </div>
                                ))}
                            </div>

                            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '30px' }}>
                                <h3 style={{ marginBottom: '15px' }}>Creation Details</h3>
                                <div style={{ display: 'flex', gap: '40px' }}>
                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Created By</label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '24px', height: '24px', background: '#6366f1', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>
                                                {lead.CreatorName?.charAt(0)}
                                            </div>
                                            <span style={{ fontWeight: '600' }}>{lead.CreatorName} ({lead.CreatorRole})</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Employee ID</label>
                                        <span style={{ fontWeight: '600' }}>{lead.CreatorEmployeeID}</span>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Date</label>
                                        <span style={{ fontWeight: '600' }}>{new Date(lead.CreatedAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            {getInvoiceNumbers(lead.payment?.BillingBreakdown).length > 0 && (
                                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '30px', marginTop: '30px' }}>
                                    <h3 style={{ marginBottom: '15px', color: '#1e293b', fontSize: '1.1rem' }}>Invoiced Details</h3>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                                        {getInvoiceNumbers(lead.payment?.BillingBreakdown).map((inv, idx) => (
                                            <div key={idx} style={{ 
                                                background: '#f1f5f9', 
                                                padding: '10px 20px', 
                                                borderRadius: '12px', 
                                                border: '1px solid #e2e8f0',
                                                display: 'flex',
                                                flexDirection: 'column'
                                            }}>
                                                <span style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800', marginBottom: '4px' }}>Invoice Number</span>
                                                <span style={{ color: '#4338ca', fontWeight: '800', fontSize: '1rem' }}>{inv}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {user.role !== 'Call Executive' && (
                            <div className="glass-card">
                                <h3 style={{ marginBottom: '20px' }}>Meeting & Activity History</h3>
                                {lead.meetings?.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        {lead.meetings.map((m, i) => (
                                            <div key={i} style={{ padding: '20px', background: '#f8fafc', borderRadius: '15px', borderLeft: '4px solid #6366f1' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                                    <div style={{ display: 'flex', gap: '15px' }}>
                                                        <span style={infoRow}><Calendar size={14} /> {new Date(m.MeetingDate).toLocaleDateString()}</span>
                                                        <span style={infoRow}><Clock size={14} /> {m.MeetingTime?.substring(0, 5)}</span>
                                                    </div>
                                                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#6366f1' }}>{m.InterestLevel}</span>
                                                </div>
                                                <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.5' }}>{m.MeetingNotes}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '15px' }}>
                                        <Calendar size={30} style={{ marginBottom: '10px', opacity: 0.5 }} />
                                        <p>No meetings recorded yet.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        {user.role === 'Admin' && (
                            <div className="glass-card" style={{ marginBottom: '30px' }}>
                                <h3>Status Tracking</h3>
                                <div style={{ margin: '20px 0', padding: '15px', background: '#f8fafc', borderRadius: '12px' }}>
                                    <label style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Current Interest Level</label>
                                    <p style={{ fontSize: '1.1rem', fontWeight: '700', marginTop: '5px' }}>{lead.meetings?.length > 0 ? lead.meetings[0].InterestLevel : 'Warm'}</p>
                                </div>
                                <div style={{ display: 'grid', gap: '10px' }}>
                                    <IconItem icon={<CheckCircle2 size={16} />} text="Meeting Attained" done={lead.meetings?.length > 0} />
                                    <IconItem icon={<FileText size={16} />} text="Quotation Requested" done={lead.meetings?.some(m => m.MeetingOutcome === 'quotation') || !!lead.QuotationPDF || lead.Status === 'Quotation Needed' || lead.Status === 'Quotation'} />
                                    <IconItem icon={<CheckCircle2 size={16} />} text="Deal Closed" done={lead.Status === 'Converted' || lead.Status === 'Paid' || lead.Status === 'Due Payment'} />
                                </div>
                            </div>
                        )}

                        {parseFloat(lead.LatestPendingAmount) > 0 && (
                            <div className="glass-card" style={{ background: '#fef2f2', border: '1px solid #fee2e2' }}>
                                <h3 style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <AlertCircle size={20} /> Due Payment
                                </h3>
                                <div style={{ marginTop: '20px', padding: '15px', background: 'white', borderRadius: '12px' }}>
                                    <label style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>Pending Amount</label>
                                    <h2 style={{ fontSize: '2rem', color: '#ef4444', margin: '5px 0' }}>₹{parseFloat(lead.LatestPendingAmount).toLocaleString()}</h2>
                                    <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#64748b' }}>
                                        Project Total: ₹{parseFloat(lead.PaymentTotal || 0).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showMeetingModal && (
                <MeetingModal
                    leadId={id}
                    onClose={() => setShowMeetingModal(false)}
                    onSuccess={handleMeetingSuccess}
                />
            )}
        </div>
    );
};

const infoRow = { display: 'flex', alignItems: 'center', gap: '6px' };
const IconItem = ({ icon, text, done }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: done ? '#10b981' : '#94a3b8', fontSize: '0.85rem', fontWeight: '600' }}>
        {icon} <span>{text}</span>
    </div>
);

export default LeadDetail;
