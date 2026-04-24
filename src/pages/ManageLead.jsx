import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, AlertCircle, Phone, Mail, Building, MapPin, Calendar, Clock, FileText, CheckCircle2, Upload, Send, XCircle, CreditCard } from 'lucide-react';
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

    const handleAmountChange = (e, setter) => {
        const val = e.target.value.replace(/[^0-9]/g, '');
        setter(val);
    };

    const handleAcceptPayment = async () => {
        const total = parseFloat(paymentTotal);
        const paidNow = parseFloat(paymentPaid);

        if (!paymentTotal || !paymentPaid || !paymentDate) return alert('Please fill in all payment details.');
        if (paidNow > total) return alert('Paid amount cannot exceed total amount.');

        const prevPaid = lead.payment ? parseFloat(lead.payment.PaidAmount) : 0;
        const newTotalPaid = isBalancePayment ? (prevPaid + paidNow) : paidNow;
        const newPending = total - newTotalPaid;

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
                    notes: isBalancePayment ? `Balance payment of ₹${paidNow} recorded.` : "Initial contract payment."
                })
            });

            if (!res.ok) throw new Error('Failed to record payment');
            const resData = await res.json();
            alert('Payment recorded successfully!');
            setShowPaymentModal(false);
            fetchLead();
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const openPaymentModal = () => {
        const pendingValue = parseFloat(lead.LatestPendingAmount || 0);
        if (pendingValue > 0) {
            setIsBalancePayment(true);
            setPaymentTotal(lead.PaymentTotal || '');
            setPaymentPaid('');
        } else {
            setIsBalancePayment(false);
            setPaymentTotal('');
            setPaymentPaid('');
        }
        setPaymentDate(new Date().toISOString().split('T')[0]);
        setShowPaymentModal(true);
    };

    const openMeetingModal = () => {
        if (lead.Status === 'Quotation Needed') {
            setOutcome('quotation');
            setIsMeetingCompleted(true);
        } else {
            setOutcome('followup');
            setIsMeetingCompleted(false);
        }
        setNotes('');
        setShowModal(true);
    };

    const handleAttendMeeting = async () => {
        const isFmQuotation = user?.role === 'Field Marketing' && outcome === 'quotation';

        if (!isFmQuotation && !notes.trim()) return alert('Please enter meeting notes.');
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('notes', isFmQuotation ? 'Quotation uploaded by Field Marketing' : notes);
            formData.append('outcome', outcome);
            formData.append('isMeetingCompleted', isMeetingCompleted ? '1' : '0');

            if (outcome === 'followup') {
                if (!followupDate) throw new Error('Please select followup date.');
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
            alert('Lead finalized successfully!');
            setShowModal(false);
            fetchLead();
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: '600', color: '#64748b', fontSize: '0.85rem' };

    if (loading) return <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader size={40} className="spin" color="#6366f1" /></div>;

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title="Manage Lead" />

            <div style={{ padding: '40px', maxWidth: '1100px', margin: '0 auto', flex: 1, width: '100%' }}>
                <header style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: '600', marginBottom: '10px' }}>← Back to Leads</button>
                        <h1 style={{ margin: 0 }}>Lead Strategy & Actions</h1>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <span style={{ padding: '6px 16px', background: '#e0e7ff', color: '#6366f1', borderRadius: '20px', fontWeight: '800', fontSize: '0.8rem' }}>{lead.Status}</span>
                    </div>
                </header>

                <div className="glass-card" style={{ padding: '40px' }}>
                    <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}><Building size={20} color="#6366f1" /> Customer Details</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                        <div><p style={labelStyle}>Full Name</p><p style={{ fontSize: '1.2rem', fontWeight: '700' }}>{lead.FullName}</p></div>
                        <div><p style={labelStyle}>Company</p><p style={{ fontSize: '1.1rem', fontWeight: '600' }}>{lead.CompanyName || 'Not Specified'}</p></div>
                        <div><p style={labelStyle}>Phone</p><p style={{ fontWeight: '600' }}>{lead.Phone}</p></div>
                        <div><p style={labelStyle}>Email</p><p style={{ fontWeight: '600' }}>{lead.Email || 'No Email'}</p></div>
                        <div style={{ gridColumn: 'span 2', marginTop: '10px', padding: '15px', background: '#f1f5f9', borderRadius: '12px' }}>
                            <p style={labelStyle}>Initial Call Note</p>
                            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.5' }}>{lead.CallNote || 'No notes available.'}</p>
                        </div>
                        <div style={{ marginTop: '10px' }}><p style={labelStyle}>Meeting Date</p><p style={{ fontWeight: '600' }}>{lead.MeetingDate ? new Date(lead.MeetingDate).toLocaleDateString() : '—'}</p></div>
                        <div style={{ marginTop: '10px' }}><p style={labelStyle}>Meeting Time</p><p style={{ fontWeight: '600' }}>{lead.MeetingTime || '—'}</p></div>
                    </div>

                    <div style={{ marginTop: '40px', paddingTop: '30px', borderTop: '1px solid #e2e8f0' }}>
                        <h3 style={{ marginBottom: '20px' }}>Quick Actions</h3>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            {lead.Status === 'Paid' ? (
                                <button className="btn-primary" disabled style={{ background: '#10b981', opacity: 0.8, width: '100%' }}>
                                    <CheckCircle2 size={18} /> Paid Successfully
                                </button>
                            ) : (
                                <>
                                    {(lead.Status === 'Interested' || lead.Status === 'Quotation Needed' || lead.Status === 'meeting followup' || lead.Status === 'call-followup') && (
                                        user?.role === 'Field Executive' && lead.Status === 'Quotation Needed' ? (
                                            <div style={{ flex: 1, padding: '15px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                                <CheckCircle2 size={18} color="#10b981" /> Request forwarded to field marketing
                                            </div>
                                        ) : (
                                            <button className="btn-primary" style={{ flex: 1 }} onClick={openMeetingModal}>
                                                <Calendar size={18} /> {lead.Status === 'Quotation Needed' ? 'Upload Quotation' : 'Attend Meeting / Finalize'}
                                            </button>
                                        )
                                    )}

                                    {(lead.Status === 'Quatation' || lead.Status === 'Quotation Done' || lead.Status === 'Due Payment') && (
                                        <button className="btn-primary" style={{ background: '#10b981', flex: 1 }} onClick={openPaymentModal}>
                                            <CreditCard size={18} /> {lead.Status === 'Due Payment' ? 'Receive Balance Payment' : 'Receive Payments'}
                                        </button>
                                    )}
                                </>
                            )}
                        </div>

                        {parseFloat(lead.LatestPendingAmount) > 0 && (
                            <div style={{ marginTop: '30px', padding: '25px', background: '#fef2f2', borderRadius: '16px', border: '1px solid #fee2e2' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <p style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Attention: Payment Pending</p>
                                        <h2 style={{ fontSize: '2.5rem', color: '#ef4444', margin: '5px 0' }}>₹{parseFloat(lead.LatestPendingAmount).toLocaleString()}</h2>
                                    </div>
                                    <button className="btn-primary" style={{ width: 'auto', padding: '12px 24px', background: '#ef4444' }} onClick={openPaymentModal}>Collect Balance</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Finalize Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2 style={{ marginBottom: '10px' }}>Meeting Outcome</h2>
                        {/* Hide standard fields if FM is uploading quotation for already requested lead */}
                        {user?.role === 'Field Marketing' && lead.Status === 'Quotation Needed' && outcome === 'quotation' ? (
                            <>
                                <div style={{ marginBottom: '20px', padding: '15px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }} className="fade-in">
                                    <p style={{ ...labelStyle, marginBottom: '10px', color: '#6366f1' }}>Reference Meeting Details</p>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                        <div>
                                            <p style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '2px' }}>Meeting Date</p>
                                            <p style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                                                {lead.meetings?.find(m => m.MeetingOutcome === 'quotation')?.MeetingDate
                                                    ? new Date(lead.meetings.find(m => m.MeetingOutcome === 'quotation').MeetingDate).toLocaleDateString()
                                                    : 'Recent'}
                                            </p>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '2px' }}>Requested By</p>
                                            <p style={{ fontSize: '0.9rem', fontWeight: '600' }}>{lead.meetings?.find(m => m.MeetingOutcome === 'quotation')?.FinalizedByRole || 'Staff'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '2px' }}>Meeting Notes</p>
                                        <p style={{ fontSize: '0.85rem', color: '#475569', fontStyle: 'italic' }}>
                                            "{lead.meetings?.find(m => m.MeetingOutcome === 'quotation')?.MeetingNotes || 'No specific notes recorded.'}"
                                        </p>
                                    </div>
                                </div>
                                <div style={{ marginBottom: '20px' }} className="fade-in">
                                    <label style={labelStyle}>Upload Quotation (PDF)</label>
                                    <input type="file" accept=".pdf" className="input-field" onChange={e => setQuotationFile(e.target.files[0])} />
                                </div>
                                <button className="btn-primary" onClick={handleAttendMeeting} disabled={submitting}>{submitting ? 'Uploading...' : 'Finalize & Send Quotation'}</button>
                            </>
                        ) : (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px', padding: '15px', background: '#f8fafc', borderRadius: '12px' }}>
                                    <span style={{ fontWeight: '700' }}>Meeting Done?</span>
                                    <button onClick={() => setIsMeetingCompleted(!isMeetingCompleted)} className={`toggle-btn ${isMeetingCompleted ? 'active' : ''}`}>
                                        <div className="toggle-handle" />
                                    </button>
                                </div>

                                {isMeetingCompleted || lead.Status === 'Quotation Needed' ? (
                                    <>
                                        <label style={labelStyle}>Meeting Notes *</label>
                                        <textarea className="input-field" style={{ height: '100px', marginBottom: '20px' }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Summary..." />

                                        <label style={labelStyle}>Next Step</label>
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                                            {['followup', 'quotation', 'rejected'].map(opt => (
                                                <button key={opt} onClick={() => setOutcome(opt)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '2px solid', borderColor: outcome === opt ? '#6366f1' : '#f1f5f9', background: outcome === opt ? '#f5f7ff' : 'white', color: outcome === opt ? '#6366f1' : '#64748b', fontWeight: '800', cursor: 'pointer' }}>{opt.toUpperCase()}</button>
                                            ))}
                                        </div>

                                        {outcome === 'followup' && (
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }} className="fade-in">
                                                <div>
                                                    <label style={labelStyle}>Followup Date</label>
                                                    <input type="date" className="input-field" value={followupDate} onChange={e => setFollowupDate(e.target.value)} required />
                                                </div>
                                                <div>
                                                    <label style={labelStyle}>Followup Time</label>
                                                    <input type="time" className="input-field" value={followupTime} onChange={e => setFollowupTime(e.target.value)} required />
                                                </div>
                                            </div>
                                        )}

                                        {outcome === 'quotation' && user?.role === 'Field Marketing' && (
                                            <div style={{ marginBottom: '20px' }} className="fade-in">
                                                <label style={labelStyle}>Upload Quotation (PDF) *</label>
                                                <input type="file" accept=".pdf" className="input-field" onChange={e => setQuotationFile(e.target.files[0])} required />
                                            </div>
                                        )}

                                        {outcome === 'rejected' && (
                                            <div style={{ padding: '15px', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fee2e2', marginBottom: '20px' }} className="fade-in">
                                                <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>Marking this lead as rejected will notify the Admin. Please ensure you have added notes explaining why.</p>
                                            </div>
                                        )}

                                        <button className="btn-primary" onClick={handleAttendMeeting} disabled={submitting}>{submitting ? 'Processing...' : 'Submit Action'}</button>
                                    </>
                                ) : (
                                    <p style={{ textAlign: 'center', color: '#94a3b8', margin: '40px 0' }}>Toggle 'Meeting Done' to continue.</p>
                                )}
                            </>
                        )}
                        <button style={{ width: '100%', marginTop: '10px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }} onClick={() => setShowModal(false)}>Cancel</button>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2 style={{ marginBottom: '20px' }}>{isBalancePayment ? 'Collect Balance Payment' : 'Receive Initial Payment'}</h2>

                        <div style={{ display: 'grid', gap: '20px' }}>
                            <div>
                                <label style={labelStyle}>Total Amount *</label>
                                <input className="input-field" value={paymentTotal} onChange={e => handleAmountChange(e, setPaymentTotal)} disabled={isBalancePayment} placeholder="₹ 0" />
                            </div>
                            <div>
                                <label style={labelStyle}>{isBalancePayment ? 'Amount Being Paid Now *' : 'Paid Amount *'}</label>
                                <input className="input-field" value={paymentPaid} onChange={e => handleAmountChange(e, setPaymentPaid)} placeholder="₹ 0" />
                            </div>

                            {(parseFloat(paymentTotal || 0) - (isBalancePayment ? (parseFloat(lead.payment?.PaidAmount || 0) + parseFloat(paymentPaid || 0)) : parseFloat(paymentPaid || 0))) > 0 && (
                                <div className="fade-in" style={{ padding: '15px', background: '#fff7ed', borderRadius: '12px', border: '1px solid #ffedd5' }}>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label style={labelStyle}>Pending Amount</label>
                                        <h3 style={{ color: '#f97316', margin: 0 }}>₹{(parseFloat(paymentTotal || 0) - (isBalancePayment ? (parseFloat(lead.payment?.PaidAmount || 0) + parseFloat(paymentPaid || 0)) : parseFloat(paymentPaid || 0))).toLocaleString()}</h3>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Due Date *</label>
                                        <input type="date" className="input-field" value={paymentDue} onChange={e => setPaymentDue(e.target.value)} required />
                                        <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '5px' }}>You will be notified 3 days before this date.</p>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label style={labelStyle}>Payment Date</label>
                                <input type="date" className="input-field" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} />
                            </div>
                        </div>

                        <button className="btn-primary" style={{ marginTop: '30px' }} onClick={handleAcceptPayment} disabled={submitting}>Confirm Payment</button>
                        <button style={{ width: '100%', marginTop: '10px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }} onClick={() => setShowPaymentModal(false)}>Cancel</button>
                    </div>
                </div>
            )}

            <style>{`
                .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; alignItems: center; justifyContent: center; backdrop-filter: blur(4px); }
                .modal-content { background: white; width: 500px; padding: 40px; borderRadius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); }
                .toggle-btn { width: 54px; height: 28px; border-radius: 14px; background: #cbd5e1; border: none; cursor: pointer; position: relative; transition: 0.3s; }
                .toggle-btn.active { background: #10b981; }
                .toggle-handle { width: 22px; height: 22px; background: white; border-radius: 50%; position: absolute; top: 3px; left: 3px; transition: 0.3s; }
                .active .toggle-handle { left: 29px; }
            `}</style>
        </div>
    );
};

export default ManageLead;
