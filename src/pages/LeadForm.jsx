import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Loader, AlertCircle, Plus, Trash2 } from 'lucide-react';
import UserHeader from '../components/UserHeader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

<<<<<<< HEAD
=======
import BackButton from '../components/BackButton';

const formatTo12Hr = (time24) => {
    if (!time24) return null;
    let [hours, minutes] = time24.split(':');
    hours = parseInt(hours);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
};

>>>>>>> 20a4077 (Implemented Field Marketing Lead Generated workflow, Lead assignment, and meeting management)
const LeadForm = ({ user }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
        company: '',
        services: [{ type: '', custom: '' }],
        address: '',
        callDate: new Date().toISOString().split('T')[0],
        callNote: '',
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

    const handleServiceChange = (index, field, value) => {
        const newServices = [...formData.services];
        newServices[index][field] = value;
        setFormData(prev => ({ ...prev, services: newServices }));
    };

    const addService = () => {
        setFormData(prev => ({ ...prev, services: [...prev.services, { type: '', custom: '' }] }));
    };

    const removeService = (index) => {
        const newServices = formData.services.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, services: newServices }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        setSubmitting(true);
        try {
            const serviceSummary = formData.services
                .map(s => s.type === 'Other' ? s.custom : s.type)
                .filter(Boolean)
                .join(', ');

            const payload = {
                fullName: formData.fullName,
                phone: formData.phone,
                email: formData.email,
                companyName: formData.company,
                serviceInterested: serviceSummary,
                address: formData.address,
                callDate: formData.callDate || null,
                callNote: formData.callNote,
                followupDate: formData.followupDate || null,
<<<<<<< HEAD
                followupTime: formData.followupTime || null,
                meetingDate: formData.meetingDate || null,
                meetingTime: formData.meetingTime || null,
=======
                followupTime: formData.status === 'followup' ? formatTo12Hr(formData.followupTime) : null,
                meetingDate: formData.meetingDate || null,
                meetingTime: formData.status === 'Interested' ? formatTo12Hr(formData.meetingTime) : null,
>>>>>>> f536cc1 (Implemented Field Marketing Lead Generated workflow, Lead assignment, and meeting management)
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
        <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title="Create New Lead" />

            <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', flex: 1, overflowY: 'auto' }}>
                <header style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between' }}>
                    <h1>Lead Creation Form</h1>
                    <button onClick={() => navigate('/dashboard')} style={{ padding: '6px 16px', background: 'white', border: '1px solid #e2e8f0', color: '#64748b', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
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

                    {formData.status === 'Interested' && (
                        <div style={{ gridColumn: 'span 2' }} className="fade-in">
                            <label style={labelStyle}>Service Interested</label>
                            {formData.services.map((service, index) => (
                                <div key={index} style={{ marginBottom: '15px' }} className="fade-in">
                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <select
                                            className="input-field"
                                            style={{ flex: 1 }}
                                            value={service.type}
                                            onChange={(e) => handleServiceChange(index, 'type', e.target.value)}
                                        >
                                            <option value="">Select Service</option>
                                            <option>Web Development</option>
                                            <option>App Development</option>
                                            <option>IVR</option>
                                            <option>Digital Marketing</option>
                                            <option value="Other">Other (Manual Entry)</option>
                                        </select>
                                        {formData.services.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeService(index)}
                                                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                    {service.type === 'Other' && (
                                        <input
                                            className="input-field fade-in"
                                            style={{ marginTop: '10px', borderStyle: 'dashed' }}
                                            placeholder="Type service name manually..."
                                            value={service.custom}
                                            onChange={(e) => handleServiceChange(index, 'custom', e.target.value)}
                                        />
                                    )}
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={addService}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', border: '1px dashed #6366f1', padding: '10px 15px', borderRadius: '10px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}
                            >
                                <Plus size={16} /> Add Another Service
                            </button>
                        </div>
                    )}

                    {formData.status === 'Interested' && (
                        <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} className="fade-in">
                            <div><label style={labelStyle}>Meeting Date</label><input type="date" name="meetingDate" className="input-field" value={formData.meetingDate} onChange={handleChange} /></div>
                            <div><label style={labelStyle}>Meeting Time</label><input type="time" name="meetingTime" className="input-field" value={formData.meetingTime} onChange={handleChange} /></div>
                        </div>
                    )}

                    {formData.status === 'followup' && (
                        <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} className="fade-in">
                            <div><label style={labelStyle}>Followup Date</label><input type="date" name="followupDate" className="input-field" value={formData.followupDate} onChange={handleChange} /></div>
                            <div><label style={labelStyle}>Followup Time</label><input type="time" name="followupTime" className="input-field" value={formData.followupTime} onChange={handleChange} /></div>
                        </div>
                    )}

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
        </div>
    );
};

const labelStyle = { display: 'block', marginBottom: '8px', color: '#94a3b8', fontSize: '0.9rem' };

export default LeadForm;
