import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Loader, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

import BackButton from '../components/BackButton';

const LeadForm = ({ user }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
        company: '',
        service: 'Web Development',
        address: '',
        callDate: '',
        callNote: '',
        otherService: '',
        status: 'Interested',
        followupDate: '',
        followupTime: '',
        meetingDate: '',
        meetingTime: '',
        reason: ''
    });

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        setSubmitting(true);
        try {
            const payload = {
                fullName: formData.fullName,
                phone: formData.phone,
                email: formData.email,
                companyName: formData.company,
                serviceInterested: formData.service === 'Other' ? formData.otherService : formData.service,
                address: formData.address,
                callDate: formData.callDate || null,
                callNote: formData.callNote,
                followupDate: formData.followupDate || null,
                followupTime: formData.followupTime || null,
                status: formData.status,
                createdBy: user?.id || null
            };
            const res = await fetch(`${API_URL}/api/leads`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: JSON.stringify(payload)
            });
            if (!res.ok) {
                const msg = await res.text();
                setSubmitError(msg || 'Failed to create lead');
                setSubmitting(false);
                return;
            }
            navigate('/leads');
        } catch (err) {
            setSubmitError('Cannot connect to server. Is the backend running?');
        }
        setSubmitting(false);
    };

    return (
        <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
            <header style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <BackButton to="/dashboard" />
                    <h1 style={{ margin: 0 }}>Create New Lead</h1>
                </div>
                <button onClick={() => navigate('/dashboard')} style={{ padding: '10px 20px', background: 'none', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
            </header>

            {submitError && (
                <div className="fade-in" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.9rem' }}>
                    <AlertCircle size={16} /> {submitError}
                </div>
            )}
            <form className="glass-card fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} onSubmit={handleSubmit}>
                <div style={{ gridColumn: 'span 1' }}>
                    <label style={labelStyle}>Full Name</label>
                    <input name="fullName" className="input-field" placeholder="Client Name" value={formData.fullName} onChange={handleChange} />
                </div>
                <div style={{ gridColumn: 'span 1' }}>
                    <label style={labelStyle}>Phone Number</label>
                    <input name="phone" className="input-field" placeholder="+1234567890" value={formData.phone} onChange={handleChange} />
                </div>
                <div style={{ gridColumn: 'span 1' }}>
                    <label style={labelStyle}>Email</label>
                    <input name="email" className="input-field" placeholder="email@example.com" value={formData.email} onChange={handleChange} />
                </div>
                <div style={{ gridColumn: 'span 1' }}>
                    <label style={labelStyle}>Company</label>
                    <input name="company" className="input-field" placeholder="Company Name" value={formData.company} onChange={handleChange} />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                    <label style={labelStyle}>Address</label>
                    <textarea name="address" className="input-field" rows="2" placeholder="Enter Full Address" value={formData.address} onChange={handleChange}></textarea>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                    <label style={labelStyle}>Call Date</label>
                    <input type="date" name="callDate" className="input-field" value={formData.callDate} onChange={handleChange} />
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                    <label style={labelStyle}>Call Note</label>
                    <textarea name="callNote" className="input-field" rows="3" placeholder="Summary of the call..." value={formData.callNote} onChange={handleChange}></textarea>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                    <label style={labelStyle}>Lead Status</label>
                    <select name="status" className="input-field" value={formData.status} onChange={handleChange}>
                        <option value="Interested">Interested</option>
                        <option value="Not Interested">Not Interested</option>
                        <option value="busy">Busy</option>
                        <option value="invalid">Invalid</option>
                        <option value="not answere">Not Answered</option>
                        <option value="followup">Followup</option>
                        <option value="not available">Not Available</option>
                    </select>
                </div>

                {/* Conditional Fields: Service Interested (Visible only if Interested) */}
                {formData.status === 'Interested' && (
                    <div style={{ gridColumn: 'span 2' }} className="fade-in">
                        <label style={labelStyle}>Service Interested</label>
                        <select name="service" className="input-field" value={formData.service} onChange={handleChange}>
                            <option>Web Development</option>
                            <option>App Development</option>
                            <option>IVR</option>
                            <option>Digital Marketing</option>
                            <option value="Other">Other</option>
                        </select>

                        {formData.service === 'Other' && (
                            <input
                                name="otherService"
                                className="input-field fade-in"
                                style={{ marginTop: '12px' }}
                                placeholder="Please specify the service"
                                value={formData.otherService}
                                onChange={handleChange}
                            />
                        )}
                    </div>
                )}

                {/* Conditional Fields: Meeting (Visible only if Interested) */}
                {formData.status === 'Interested' && (
                    <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} className="fade-in">
                        <div><label style={labelStyle}>Meeting Date</label><input type="date" name="meetingDate" className="input-field" value={formData.meetingDate} onChange={handleChange} /></div>
                        <div><label style={labelStyle}>Meeting Time</label><input type="time" name="meetingTime" className="input-field" value={formData.meetingTime} onChange={handleChange} /></div>
                    </div>
                )}

                {/* Conditional Fields: Followup (Visible only if Followup) */}
                {formData.status === 'followup' && (
                    <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} className="fade-in">
                        <div><label style={labelStyle}>Followup Date</label><input type="date" name="followupDate" className="input-field" value={formData.followupDate} onChange={handleChange} /></div>
                        <div><label style={labelStyle}>Followup Time</label><input type="time" name="followupTime" className="input-field" value={formData.followupTime} onChange={handleChange} /></div>
                    </div>
                )}

                {/* Conditional Fields: Reason (Visible only if Not Interested) */}
                {formData.status === 'Not Interested' && (
                    <div style={{ gridColumn: 'span 2' }} className="fade-in">
                        <label style={labelStyle}>Reason</label>
                        <textarea name="reason" className="input-field" rows="3" placeholder="Why not interested?" value={formData.reason} onChange={handleChange}></textarea>
                    </div>
                )}

                <button type="submit" className="btn-primary" style={{ gridColumn: 'span 2', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} disabled={submitting}>
                    {submitting
                        ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</>
                        : <><Save size={16} /> {formData.status === 'Interested' ? 'Save Lead & Notify Team' : 'Save Lead'}</>
                    }
                </button>
            </form>
        </div>
    );
};

const labelStyle = { display: 'block', marginBottom: '8px', color: '#94a3b8', fontSize: '0.9rem' };

export default LeadForm;
