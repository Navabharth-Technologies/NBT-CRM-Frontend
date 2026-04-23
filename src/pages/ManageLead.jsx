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
            const latest = lead.meetings?.[0];
            if (latest) setPrevMeeting(latest);
        }
    }, [lead]);

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentTotal, setPaymentTotal] = useState('');
    const [paymentPaid, setPaymentPaid] = useState('');
    const [paymentDate, setPaymentDate] = useState('');
    const [paymentDue, setPaymentDue] = useState('');

    // Reject Modal State
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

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

    useEffect(() => {
        fetchLead();
    }, [id]);

    const handleAcceptPayment = async () => {
        const total = parseFloat(paymentTotal);
        const paidNow = parseFloat(paymentPaid);
        const prevPaid = lead.payment ? parseFloat(lead.payment.PaidAmount) : 0;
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
                    paidAmount: newTotalPaid,
                    pendingAmount: newPending,
                    paymentDate: paymentDate,
                    duePaymentDate: newPending > 0 ? paymentDue : null,
                    notes: isBalancePayment ? `Balance payment of ₹${paidNow} recorded.` : "First payment recorded."
                })
            });

            if (!res.ok) throw new Error('Failed to record payment');
            const resData = await res.json();
            setLead(prev => ({ ...prev, Status: resData.status }));
            setShowPaymentModal(false);
            alert(resData.status === 'Paid' ? 'Full payment completed!' : `Payment recorded. Remaining: ₹${newPending}`);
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
            setPaymentDate(new Date().toISOString().split('T')[0]);
        } else {
            setIsBalancePayment(false);
            setPaymentTotal('');
            setPaymentPaid('');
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
            formData.append('isMeetingCompleted', isMeetingCompleted ? '1' : '0');

            if (outcome === 'followup') {
                formData.append('followupDate', followupDate);
                formData.append('followupTime', formatTo12Hr(followupTime));
            }
            if (outcome === 'quotation' && quotationFile) {
                formData.append('quotationPDF', quotationFile);
            }

            const res = await fetch(`${API_URL}/api/leads/${id}/attend-meeting`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` },
                body: formData
            });

            if (!res.ok) throw new Error('Failed to update status');
            const resData = await res.json();
            setLead(prev => ({ ...prev, Status: resData.status }));
            setShowModal(false);
            alert(`Process completed: Status is now ${resData.status}`);
            fetchLead();
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569', fontSize: '0.9rem' };

    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}><Loader size={40} className="animate-spin" color="#6366f1" /></div>;
    if (error || !lead) return <div style={{ padding: '40px', textAlign: 'center' }}><AlertCircle size={48} color="#ef4444" /><p>{error || 'Lead not found'}</p></div>;

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title="Lead Management Action" />
            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', flex: 1 }}>
                <header style={{ marginBottom: '30px' }}>
                    <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: '600' }}>← Back </button>
                    <h1>Manage Lead Record</h1>
                </header>

                <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', padding: '40px' }}>
                    <div>
                        <h3 style={{ color: '#6366f1', marginBottom: '20px' }}>Personal Info</h3>
                        <p><strong>Name:</strong> {lead.FullName}</p>
                        <p><strong>Phone:</strong> {lead.Phone}</p>
                        <p><strong>Email:</strong> {lead.Email}</p>
                        <p><strong>Status:</strong> <span style={{ color: '#6366f1', fontWeight: 'bold' }}>{lead.Status}</span></p>
                    </div>
                    {parseFloat(lead.LatestPendingAmount) > 0 && (
                        <div style={{ background: '#fff1f2', padding: '20px', borderRadius: '16px', border: '1px solid #ffe4e6' }}>
                            <p style={{ color: '#e11d48', fontSize: '0.8rem', fontWeight: 'bold' }}>PENDING BALANCE</p>
                            <p style={{ fontSize: '2rem', fontWeight: '800', color: '#e11d48' }}>₹{parseFloat(lead.LatestPendingAmount).toLocaleString()}</p>
                        </div>
                    )}

                    <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
                        {['Interested', 'Meeting Scheduled', 'Quatation', 'Due Payment', 'Quotation Needed', 'followup', 'call-followup', 'meeting followup'].includes(lead.Status) ? (
                            <>
                                {lead.Status === 'Due Payment' && (
                                    <button onClick={openPaymentModal} className="btn-primary" style={{ background: '#10b981' }}><CheckCircle2 size={20} /> Pay Balance</button>
                                )}
                                <button onClick={() => setShowModal(true)} className="btn-primary" style={{ background: '#6366f1' }}><Calendar size={20} /> Attend Meeting / Finalize</button>
                                <button onClick={() => setShowRejectModal(true)} className="btn-primary" style={{ background: '#ef4444' }}><XCircle size={20} /> Reject Lead</button>
                            </>
                        ) : (
                            <button disabled className="btn-primary" style={{ opacity: 0.7 }}>{lead.Status}</button>
                        )}
                    </div>
                </div>
            </div>

            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'white', width: '550px', borderRadius: '24px', padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.2)' }}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Finalize Lead Status</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '24px' }}>Review the meeting results and select the next step.</p>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '24px', padding: '15px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                            <span style={{ fontWeight: '600', color: '#475569' }}>Meeting Completed?</span>
                            <button
                                onClick={() => setIsMeetingCompleted(!isMeetingCompleted)}
                                style={{
                                    width: '50px',
                                    height: '24px',
                                    borderRadius: '12px',
                                    background: isMeetingCompleted ? '#10b981' : '#cbd5e1',
                                    border: 'none',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    transition: '0.3s'
                                }}
                            >
                                <div style={{
                                    width: '18px',
                                    height: '18px',
                                    background: 'white',
                                    borderRadius: '50%',
                                    position: 'absolute',
                                    top: '3px',
                                    left: isMeetingCompleted ? '29px' : '3px',
                                    transition: '0.3s'
                                }} />
                            </button>
                            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: isMeetingCompleted ? '#10b981' : '#94a3b8' }}>
                                {isMeetingCompleted ? 'YES' : 'NO'}
                            </span>
                        </div>

                        {(!isMeetingCompleted && lead.Status !== 'Quotation Needed') ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                                <AlertCircle size={30} style={{ marginBottom: '10px' }} />
                                <p>Please mark meeting as completed to enable actions.</p>
                                <button style={{ marginTop: '20px', background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: '24px' }}>
                                <div>
                                    <label style={labelStyle}>Meeting Notes</label>
                                    <textarea
                                        className="input-field"
                                        style={{ height: '100px', resize: 'none' }}
                                        placeholder="Summary..."
                                        value={notes}
                                        onChange={e => setNotes(e.target.value)}
                                    ></textarea>
                                </div>
                                <div>
                                    <label style={labelStyle}>Outcome</label>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        {['followup', 'quotation', 'rejected'].map(opt => (
                                            <button
                                                key={opt}
                                                onClick={() => setOutcome(opt)}
                                                style={{
                                                    flex: 1,
                                                    padding: '12px',
                                                    borderRadius: '12px',
                                                    border: '2px solid',
                                                    borderColor: outcome === opt ? '#6366f1' : '#f1f5f9',
                                                    background: outcome === opt ? '#6366f110' : 'white',
                                                    color: outcome === opt ? '#6366f1' : '#64748b',
                                                    fontWeight: '700',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {opt.charAt(0).toUpperCase() + opt.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {outcome === 'followup' && (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                        <input type="date" className="input-field" value={followupDate} onChange={e => setFollowupDate(e.target.value)} />
                                        <input type="time" className="input-field" value={followupTime} onChange={e => setFollowupTime(e.target.value)} />
                                    </div>
                                )}

                                {outcome === 'quotation' && (
                                    <input type="file" accept="application/pdf" onChange={e => setQuotationFile(e.target.files[0])} />
                                )}

                                <div style={{ display: 'flex', gap: '15px' }}>
                                    <button className="btn-primary" style={{ flex: 1 }} onClick={handleAttendMeeting} disabled={submitting}>
                                        {submitting ? 'Updating...' : 'Submit Action'}
                                    </button>
                                    <button style={{ flex: 0.5, background: '#f1f5f9', border: 'none', borderRadius: '12px', cursor: 'pointer' }} onClick={() => setShowModal(false)}>Cancel</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageLead;
