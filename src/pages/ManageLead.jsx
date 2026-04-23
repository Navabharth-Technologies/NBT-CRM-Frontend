import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, AlertCircle, Phone, Mail, Building, MapPin, Calendar, Clock, FileText, CheckCircle2, Upload, Send, XCircle } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const formatTo12Hr = (time24) => {
    if (!time24) return null;
    let [hours, minutes] = time24.split(':');
    hours = parseInt(hours);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
};

const ManageLead = ({ user }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [isBalancePayment, setIsBalancePayment] = useState(false);

    // Modal State
    const [outcome, setOutcome] = useState('followup');
    const [notes, setNotes] = useState('');
    const [followupDate, setFollowupDate] = useState('');
    const [followupTime, setFollowupTime] = useState('');
    const [quotationFile, setQuotationFile] = useState(null);
    const [isMeetingCompleted, setIsMeetingCompleted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [prevMeeting, setPrevMeeting] = useState(null);

    useEffect(() => {
        if (lead && lead.Status === 'Quotation Needed') {
            setOutcome('quotation');
            // Find the latest meeting recorded by FE
            const latest = lead.meetings?.[0];
            if (latest) setPrevMeeting(latest);
        }
    }, [lead]);

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentTotal, setPaymentTotal] = useState('');
    const [paymentPaid, setPaymentPaid] = useState('');
    const [paymentPending, setPaymentPending] = useState('');
    const [paymentDate, setPaymentDate] = useState('');
    const [paymentDue, setPaymentDue] = useState('');

    // Reject Modal State
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    useEffect(() => {
        const fetchLead = async () => {
            try {
                const res = await fetch(`${API_URL}/api/leads/${id}?t=${Date.now()}`, {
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

    const submitRejectLead = async () => {
        if (!rejectReason.trim()) return alert('Please enter a reason for rejection.');
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('outcome', 'rejected');
            formData.append('reason', rejectReason);
            formData.append('notes', 'Lead rejected by user');
            formData.append('isMeetingCompleted', '0');

            const res = await fetch(`${API_URL}/api/leads/${id}/attend-meeting`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: formData
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || 'Failed to reject lead');
            }

            setLead(prev => ({ ...prev, Status: 'Canceled' }));
            setShowRejectModal(false);
            alert('Lead Rejected successfully');
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleAcceptPayment = async () => {
        const total = parseFloat(paymentTotal);
        const paidNow = parseFloat(paymentPaid);
        const prevPaid = lead.payment ? parseFloat(lead.payment.PaidAmount) : 0;

        // If it's a balance payment, the "PaidAmount" in the record should probably be the CUMULATIVE amount?
        // Or do we store each payment as a separate row?
        // The user said "completing due payment will also reflect in table payment_leads".
        // Usually, storing cumulative is easier for the "latest" logic we have in leads.js.

        const newTotalPaid = isBalancePayment ? (prevPaid + paidNow) : paidNow;
        const newPending = total - newTotalPaid;

        if (!paymentTotal || !paymentPaid || !paymentDate) return alert('Please fill in required fields.');

        setSubmitting(true);
        try {
            const res = await fetch(`${API_URL}/api/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: JSON.stringify({
                    leadId: id,
                    totalAmount: total,
                    paidAmount: newTotalPaid, // Cumulative
                    pendingAmount: newPending,
                    paymentDate: paymentDate,
                    duePaymentDate: newPending > 0 ? paymentDue : null,
                    notes: isBalancePayment ? `Balance payment of ₹${paidNow} recorded.` : "First payment recorded."
                })
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || 'Failed to record payment');
            }

            const resData = await res.json();
            setLead(prev => ({ ...prev, Status: resData.status }));
            setShowPaymentModal(false);
            alert(resData.status === 'Paid' ? 'Full payment completed! Status is now Paid.' : `Payment recorded. Remaining balance: ₹${newPending}`);
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const openPaymentModal = () => {
        const s = (lead.Status || '').toLowerCase();
        const pendingValue = parseFloat(lead.LatestPendingAmount || 0);
        const isActuallyDue = s.includes('due') || pendingValue > 0;

        if (isActuallyDue) {
            setIsBalancePayment(true);
            setPaymentTotal(lead.PaymentTotal || '');
            setPaymentPaid('');
            setPaymentPending(pendingValue);
            setPaymentDate(new Date().toISOString().split('T')[0]);
        } else {
            setIsBalancePayment(false);
            setPaymentTotal('');
            setPaymentPaid('');
            setPaymentPending('');
            setPaymentDate(new Date().toISOString().split('T')[0]);
        }
        setShowPaymentModal(true);
    };

    const handleAttendMeeting = async () => {
        if (!outcome) return alert('Please select an outcome behavior');

        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('notes', notes);
            formData.append('outcome', outcome);
            const completedValue = isMeetingCompleted ? '1' : '0';
            formData.append('isMeetingCompleted', completedValue);

            if (outcome === 'followup') {
                formData.append('followupDate', followupDate);
                formData.append('followupTime', formatTo12Hr(followupTime));
            }

            if (outcome === 'quotation' && quotationFile) {
                formData.append('quotationPDF', quotationFile);
            }

            const res = await fetch(`${API_URL}/api/leads/${id}/attend-meeting`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: formData
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || 'Failed to update status');
            }

            const resData = await res.json();
            setLead(prev => ({ ...prev, Status: resData.status }));
            setShowModal(false);
            alert(`Process completed: Status is now ${resData.status}`);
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
                    <button onClick={() => navigate(user?.role === 'Field Executive' ? '/leads' : '/leads/interested')} style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                        <AlertCircle size={18} /> Back to {user?.role === 'Field Executive' ? 'Assigned Leads' : 'Interested Leads'}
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
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Lead Generation Follow-up</p><p style={{ fontWeight: '600' }}>{lead.FollowupDate ? new Date(lead.FollowupDate).toLocaleDateString() : '—'}</p></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><Clock size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Lead Pref. Time</p><p style={{ fontWeight: '600' }}>{lead.FollowupTime || '—'}</p></div>
                        </div>

                        {lead.MeetingFollowupDate && (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '40px', height: '40px', background: 'rgba(245,158,11,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}><Calendar size={20} /></div>
                                    <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Meeting Follow-up</p><p style={{ fontWeight: '600', color: '#f59e0b' }}>{new Date(lead.MeetingFollowupDate).toLocaleDateString()}</p></div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '40px', height: '40px', background: 'rgba(245,158,11,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}><Clock size={20} /></div>
                                    <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Meeting Pref. Time</p><p style={{ fontWeight: '600', color: '#f59e0b' }}>{lead.MeetingFollowupTime || '—'}</p></div>
                                </div>
                            </>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}><CheckCircle2 size={20} /></div>
                            <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Current Status</p><span style={{ padding: '4px 12px', background: '#6366f11a', color: '#6366f1', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700' }}>{lead.Status}</span></div>
                        </div>
                        {lead.QuotationPDF && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ width: '40px', height: '40px', background: 'rgba(16,185,129,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}><FileText size={20} /></div>
                                <div><p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Quotation</p><a href={`${API_URL}${lead.QuotationPDF}`} target="_blank" rel="noreferrer" style={{ fontWeight: '600', color: '#6366f1' }}>View PDF</a></div>
                            </div>
                        )}
                        {parseFloat(lead.LatestPendingAmount) > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '10px', padding: '12px', background: '#fff1f2', borderRadius: '12px', border: '1px solid #ffe4e6' }}>
                                <div style={{ width: '40px', height: '40px', background: '#ffe4e6', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e11d48' }}><AlertCircle size={20} /></div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: '#e11d48', fontWeight: '700', textTransform: 'uppercase' }}>Current Balance Due</p>
                                    <p style={{ fontWeight: '800', color: '#e11d48', fontSize: '1.6rem' }}>₹{parseFloat(lead.LatestPendingAmount).toLocaleString()}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
                        {lead.Status === 'Quatation' || lead.Status === 'Due Payment' ? (
                            <>
                                <button
                                    onClick={openPaymentModal}
                                    style={{
                                        padding: '16px 40px',
                                        background: '#10b981',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '12px',
                                        fontSize: '1.1rem',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        boxShadow: '0 10px 20px rgba(16, 185, 129, 0.2)'
                                    }}
                                >
                                    <CheckCircle2 size={20} /> {lead.Status === 'Due Payment' ? 'Pay Balance' : 'Accept Payment'}
                                </button>
                                {lead.Status === 'Quatation' && (
                                    <button
                                        onClick={() => setShowRejectModal(true)}
                                        style={{
                                            padding: '16px 40px',
                                            background: '#ef4444',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '12px',
                                            fontSize: '1.1rem',
                                            fontWeight: '700',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            boxShadow: '0 10px 20px rgba(239, 68, 68, 0.2)'
                                        }}
                                    >
                                        <XCircle size={20} /> Reject Lead
                                    </button>
                                )}
                            </>
                        ) : (
                            <button
                                onClick={() => setShowModal(true)}
                                disabled={['Canceled', 'Converted', 'Paid'].includes(lead.Status)}
                                style={{
                                    padding: '16px 40px',
                                    background: lead.Status === 'Canceled' ? '#ef4444' : ['Converted', 'Paid'].includes(lead.Status) ? '#10b981' : '#6366f1',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '1.1rem',
                                    fontWeight: '700',
                                    cursor: ['Canceled', 'Converted', 'Paid'].includes(lead.Status) ? 'default' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    boxShadow: '0 10px 20px rgba(99, 102, 241, 0.2)'
                                }}
                            >
                                {lead.Status === 'Canceled' ? '✘ Rejected' : lead.Status === 'Converted' ? '✓ Converted' : lead.Status === 'Paid' ? '✓ Paid Successfully' : 'Attend Meeting / Finalize'}
                            </button>
                        )}
                    </div>

                    {lead.meetings && lead.meetings.length > 0 && (
                        <div style={{ gridColumn: 'span 2', marginTop: '40px' }}>
                            <h3 style={{ color: '#6366f1', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px', marginBottom: '20px' }}>Meeting & Followup History</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {lead.meetings.map((m, idx) => (
                                    <div key={idx} style={{ padding: '20px', background: '#fafbff', borderRadius: '12px', border: '1px solid #edf2f7', position: 'relative' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <span style={{ fontWeight: '700', color: '#1e293b' }}>
                                                    {m.MeetingOutcome ? m.MeetingOutcome.toUpperCase() : 'MEETING'}
                                                </span>
                                                {m.IsMeetingCompleted && (
                                                    <span style={{ fontSize: '0.7rem', background: '#10b98120', color: '#10b981', padding: '2px 8px', borderRadius: '10px', fontWeight: '800' }}>✓ COMPLETED</span>
                                                )}
                                                {!m.IsMeetingCompleted && m.MeetingOutcome && (
                                                    <span style={{ fontSize: '0.7rem', background: '#94a3b820', color: '#94a3b8', padding: '2px 8px', borderRadius: '10px', fontWeight: '800' }}>NOT COMPLETED</span>
                                                )}
                                            </div>
                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                                {new Date(m.MeetingDate).toLocaleDateString()} at {m.MeetingTime}
                                            </span>
                                        </div>
                                        <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: '1.5' }}>{m.MeetingNotes}</p>

                                        {m.MeetingOutcome === 'followup' && m.NextFollowupDate && (
                                            <div style={{ marginTop: '10px', padding: '10px', background: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.1)', display: 'flex', gap: '20px' }}>
                                                <div style={{ fontSize: '0.85rem' }}><span style={{ color: '#f59e0b', fontWeight: '600' }}>Next Followup:</span> {new Date(m.NextFollowupDate).toLocaleDateString()}</div>
                                                <div style={{ fontSize: '0.85rem' }}><span style={{ color: '#f59e0b', fontWeight: '600' }}>Preferred Time:</span> {m.PreferredTime}</div>
                                            </div>
                                        )}

                                        {m.QuotationPath && (
                                            <div style={{ marginTop: '10px' }}>
                                                <a href={`${API_URL}${m.QuotationPath}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.85rem', color: '#6366f1', fontWeight: '600', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <FileText size={14} /> View Quotation Sent
                                                </a>
                                            </div>
                                        )}

                                        <div style={{ marginTop: '10px', textAlign: 'right', fontSize: '0.75rem', color: '#cbd5e1', fontStyle: 'italic' }}>
                                            Finalized by {m.FinalizedByRole} (ID: {m.FinalizedBy})
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Reject Lead Modal */}
            {showRejectModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setShowRejectModal(false)}>
                    <div style={{ background: 'white', width: '500px', borderRadius: '24px', padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Reject Lead</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '32px' }}>Please provide a reason for rejecting this lead.</p>

                        <div style={{ display: 'grid', gap: '20px' }}>
                            <div>
                                <label style={labelStyle}>Reason</label>
                                <textarea
                                    className="input-field"
                                    style={{ height: '120px', resize: 'none', padding: '15px', width: '100%', boxSizing: 'border-box' }}
                                    placeholder="Enter reason for rejection..."
                                    value={rejectReason}
                                    onChange={e => setRejectReason(e.target.value)}
                                ></textarea>
                            </div>

                            <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                                <button className="btn-primary" style={{ flex: 1, height: '56px', fontSize: '1.1rem', background: '#ef4444' }} onClick={submitRejectLead} disabled={submitting}>
                                    {submitting ? 'Processing...' : 'Submit Rejection'}
                                </button>
                                <button style={{ flex: 0.5, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }} onClick={() => setShowRejectModal(false)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setShowPaymentModal(false)}>
                    <div style={{ background: 'white', width: '500px', borderRadius: '24px', padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{isBalancePayment ? 'Finalize Balance' : 'Accept Payment'}</h2>
                        <div style={{ marginBottom: '24px', padding: '12px', background: '#f1f5f9', borderRadius: '12px', borderLeft: '4px solid #6366f1' }}>
                            <p style={{ fontWeight: '700', color: '#1e293b' }}>{lead.FullName}</p>
                            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{lead.CompanyName || 'No Company'}</p>
                        </div>
                        <p style={{ color: '#94a3b8', marginBottom: '24px' }}>{isBalancePayment ? 'Record a follow-up payment for this lead.' : 'Enter payment details to finalize this lead.'}</p>

                        <div style={{ display: 'grid', gap: '20px' }}>
                            {isBalancePayment ? (
                                <div style={{ background: '#fef3c7', padding: '20px', borderRadius: '16px', border: '1px solid #fde68a', marginBottom: '10px' }}>
                                    <p style={{ fontSize: '0.8rem', color: '#92400e', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>Current Outstanding Balance</p>
                                    <p style={{ fontSize: '2.5rem', fontWeight: '800', color: '#92400e' }}>₹{parseFloat(lead.LatestPendingAmount || 0).toLocaleString()}</p>
                                </div>
                            ) : (
                                <div>
                                    <label style={labelStyle}>Total Quotation Amount</label>
                                    <input type="number" className="input-field" value={paymentTotal} onChange={e => {
                                        setPaymentTotal(e.target.value);
                                        const paid = parseFloat(paymentPaid || 0);
                                        const total = parseFloat(e.target.value || 0);
                                        setPaymentPending(total - paid);
                                    }} placeholder="Enter full amount" />
                                </div>
                            )}

                            <div>
                                <label style={labelStyle}>{isBalancePayment ? 'New Amount Received' : 'Advance Amount Paid'}</label>
                                <input type="number" className="input-field" value={paymentPaid} onChange={e => {
                                    setPaymentPaid(e.target.value);
                                    const total = parseFloat(lead.PaymentTotal || paymentTotal || 0);
                                    const now = parseFloat(e.target.value || 0);
                                    const prev = isBalancePayment ? parseFloat(lead.LatestPaidAmount || 0) : 0;
                                    setPaymentPending(total - (prev + now));
                                }} placeholder="Enter amount received" />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div>
                                    <label style={labelStyle}>New Remaining Balance</label>
                                    <input type="text" className="input-field" value={`₹${parseFloat(paymentPending || 0).toLocaleString()}`} readOnly disabled style={{ background: '#f8fafc', fontWeight: '700', color: parseFloat(paymentPending) > 0 ? '#ef4444' : '#10b981' }} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Payment Date</label>
                                    <input type="date" className="input-field" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} />
                                </div>
                            </div>

                            {parseFloat(paymentPending) > 0 && (
                                <div>
                                    <label style={labelStyle}>Next Due Date</label>
                                    <input type="date" className="input-field" value={paymentDue} onChange={e => setPaymentDue(e.target.value)} />
                                </div>
                            )}

                            {isBalancePayment && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 5px', fontSize: '0.8rem', borderTop: '1px dashed #e2e8f0', marginTop: '10px' }}>
                                    <span style={{ color: '#94a3b8' }}>Quotation Total: ₹{parseFloat(lead.PaymentTotal || 0).toLocaleString()}</span>
                                    <span style={{ color: '#94a3b8' }}>Previously Paid: ₹{parseFloat(lead.LatestPaidAmount || 0).toLocaleString()}</span>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                                <button className="btn-primary" style={{ flex: 1, height: '56px', fontSize: '1.1rem' }} onClick={handleAcceptPayment} disabled={submitting}>
                                    {submitting ? 'Processing...' : 'Complete'}
                                </button>
                                <button style={{ flex: 0.5, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }} onClick={() => setShowPaymentModal(false)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Comprehensive Outcome Modal */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setShowModal(false)}>
                    <div style={{ background: 'white', width: '550px', borderRadius: '24px', padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Finalize Lead Status</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '24px' }}>Review the meeting results and select the next step for this lead.</p>

                        {prevMeeting && (
                            <div style={{ marginBottom: '24px', padding: '15px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <p style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>Previous FE Meeting Info</p>
                                <p style={{ fontWeight: '600', marginBottom: '5px' }}>Notes: {prevMeeting.MeetingNotes}</p>
                                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>By: {prevMeeting.FinalizedByRole} on {new Date(prevMeeting.MeetingDate).toLocaleDateString()}</p>
                            </div>
                        )}

                        <div style={{ display: 'grid', gap: '24px' }}>
                            <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <p style={{ fontWeight: '700', color: '#1e293b' }}>Meeting Completed?</p>
                                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Toggle ON to enable result fields</p>
                                </div>
                                <button
                                    onClick={() => setIsMeetingCompleted(!isMeetingCompleted)}
                                    style={{
                                        width: '60px',
                                        height: '32px',
                                        borderRadius: '20px',
                                        background: isMeetingCompleted ? '#10b981' : '#cbd5e1',
                                        position: 'relative',
                                        border: 'none',
                                        cursor: 'pointer',
                                        transition: '0.3s'
                                    }}
                                >
                                    <div style={{
                                        width: '24px',
                                        height: '24px',
                                        background: 'white',
                                        borderRadius: '50%',
                                        position: 'absolute',
                                        top: '4px',
                                        left: isMeetingCompleted ? '32px' : '4px',
                                        transition: '0.3s',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                    }} />
                                </button>
                            </div>

                            {lead.Status !== 'Quotation Needed' && (
                                <div style={{ opacity: isMeetingCompleted ? 1 : 0.5, pointerEvents: isMeetingCompleted ? 'all' : 'none' }}>
                                    <label style={labelStyle}>Meeting Notes</label>
                                    <textarea
                                        className="input-field"
                                        style={{ height: '100px', resize: 'none', padding: '15px' }}
                                        placeholder="Brief summary of the meeting..."
                                        value={notes}
                                        onChange={e => setNotes(e.target.value)}
                                        disabled={!isMeetingCompleted}
                                    ></textarea>
                                </div>
                            )}

                            {lead.Status !== 'Quotation Needed' && (
                                <div style={{ opacity: isMeetingCompleted ? 1 : 0.5, pointerEvents: isMeetingCompleted ? 'all' : 'none' }}>
                                    <label style={labelStyle}>Meeting Outcome</label>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        {[
                                            { id: 'followup', label: 'Followup', color: '#f59e0b' },
                                            { id: 'quotation', label: 'Quoted', color: '#10b981' },
                                            { id: 'rejected', label: 'Rejected', color: '#ef4444' }
                                        ].map(opt => (
                                            <button
                                                key={opt.id}
                                                onClick={() => setOutcome(opt.id)}
                                                disabled={!isMeetingCompleted}
                                                style={{
                                                    flex: 1,
                                                    padding: '12px',
                                                    borderRadius: '12px',
                                                    border: '2px solid',
                                                    borderColor: outcome === opt.id ? opt.color : '#f1f5f9',
                                                    background: outcome === opt.id ? `${opt.color}10` : 'white',
                                                    color: outcome === opt.id ? opt.color : '#64748b',
                                                    fontWeight: '700',
                                                    cursor: isMeetingCompleted ? 'pointer' : 'default',
                                                    transition: '0.2s'
                                                }}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {outcome === 'followup' && lead.Status !== 'Quotation Needed' && (
                                <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', opacity: isMeetingCompleted ? 1 : 0.5, pointerEvents: isMeetingCompleted ? 'all' : 'none' }}>
                                    <div>
                                        <label style={labelStyle}><Calendar size={14} style={{ marginRight: '6px' }} /> Next Followup</label>
                                        <input type="date" className="input-field" value={followupDate} onChange={e => setFollowupDate(e.target.value)} disabled={!isMeetingCompleted} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}><Clock size={14} style={{ marginRight: '6px' }} /> Preferred Time</label>
                                        <input type="time" className="input-field" value={followupTime} onChange={e => setFollowupTime(e.target.value)} disabled={!isMeetingCompleted} />
                                    </div>
                                </div>
                            )}

                            {outcome === 'quotation' && user?.role !== 'Field Executive' && (
                                <div className="fade-in" style={{ opacity: isMeetingCompleted ? 1 : 0.5, pointerEvents: isMeetingCompleted ? 'all' : 'none' }}>
                                    <label style={labelStyle}><Upload size={14} style={{ marginRight: '6px' }} /> Upload Quotation PDF</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type="file"
                                            accept="application/pdf"
                                            onChange={e => setQuotationFile(e.target.files[0])}
                                            style={{ position: 'absolute', inset: 0, opacity: 0, cursor: isMeetingCompleted ? 'pointer' : 'default' }}
                                            disabled={!isMeetingCompleted}
                                        />
                                        <div style={{ padding: '20px', border: '2px dashed #e2e8f0', borderRadius: '12px', textAlign: 'center', color: '#94a3b8' }}>
                                            {quotationFile ? <span style={{ color: '#10b981', fontWeight: '600' }}>✓ {quotationFile.name}</span> : 'Click or Drag to upload Quotation PDF'}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {outcome === 'quotation' && user?.role === 'Field Executive' && (
                                <div className="fade-in" style={{ padding: '20px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.1)', opacity: isMeetingCompleted ? 1 : 0.5 }}>
                                    <p style={{ color: '#10b981', fontSize: '0.9rem', fontWeight: '600', textAlign: 'center' }}>
                                        Meeting completed successfully. Field Marketing will be notified to prepare and upload the quotation.
                                    </p>
                                </div>
                            )}

                            {outcome === 'rejected' && (
                                <div className="fade-in" style={{ padding: '20px', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fee2e2', opacity: isMeetingCompleted ? 1 : 0.5 }}>
                                    <p style={{ color: '#ef4444', fontSize: '0.9rem', fontWeight: '600', textAlign: 'center' }}>
                                        Are you sure? This lead will be marked as "Canceled" and closed.
                                    </p>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                                <button
                                    className="btn-primary"
                                    style={{ flex: 1, height: '56px', fontSize: '1.1rem', opacity: isMeetingCompleted ? 1 : 0.7 }}
                                    onClick={handleAttendMeeting}
                                    disabled={submitting || !isMeetingCompleted}
                                >
                                    {submitting ? 'Processing...' : <><Send size={18} style={{ marginRight: '10px' }} /> {lead?.Status === 'Quotation Needed' ? 'Upload & Send Quotation' : 'Finalize Lead'}</>}
                                </button>
                                <button style={{ flex: 0.5, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const labelStyle = { display: 'flex', alignItems: 'center', marginBottom: '8px', color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' };

export default ManageLead;
