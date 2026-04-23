import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, AlertCircle, Phone, Mail, Building, Save, Clock, Calendar } from 'lucide-react';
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

const CallFollowupManage = ({ user }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Form State
    const [callNote, setCallNote] = useState('');
    const [status, setStatus] = useState('call-followup');
    const [followupDate, setFollowupDate] = useState('');
    const [followupTime, setFollowupTime] = useState('');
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
                setCallNote(data.CallNote || '');
                setStatus(data.Status || 'call-followup');
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchLead();
    }, [id]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                status,
                callNote,
                followupDate: status === 'call-followup' ? followupDate : null,
                followupTime: status === 'call-followup' ? formatTo12Hr(followupTime) : null
            };

            const res = await fetch(`${API_URL}/api/leads/${id}/call-update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Failed to update lead');

            alert('Lead updated successfully');
            navigate('/leads/lead-gen-followup');
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
            <Loader size={40} className="spin" color="#6366f1" />
        </div>
    );

    if (error || !lead) return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
            <AlertCircle size={48} color="#ef4444" />
            <p>{error || 'Lead not found'}</p>
            <button className="btn-primary" onClick={() => navigate('/leads/lead-gen-followup')}>Back to list</button>
        </div>
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title="Manage Follow-up" />

            <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
                <div style={{ marginBottom: '30px' }}>
                    <h1 style={{ fontSize: '1.8rem', color: '#1e293b' }}>Update Follow-up: {lead.FullName}</h1>
                    <p style={{ color: '#64748b' }}>{lead.CompanyName} • {lead.Phone}</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                    <div className="glass-card" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Client Overview</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={infoRow}><Phone size={16} /> {lead.Phone}</div>
                            <div style={infoRow}><Mail size={16} /> {lead.Email || 'No Email'}</div>
                            <div style={infoRow}><Building size={16} /> {lead.CompanyName || 'No Company'}</div>
                            <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '12px', marginTop: '10px' }}>
                                <p style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '5px' }}>Original Call Note</p>
                                <p style={{ fontSize: '0.9rem', color: '#475569' }}>{lead.CallNote}</p>
                            </div>
                        </div>
                    </div>

                    <form className="glass-card" style={{ padding: '30px' }} onSubmit={handleUpdate}>
                        <h3 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Updating Details</h3>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={labelStyle}>New Call Note</label>
                            <textarea
                                className="input-field"
                                rows="4"
                                value={callNote}
                                onChange={e => setCallNote(e.target.value)}
                                placeholder="Summary of the followup call..."
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={labelStyle}>Lead Status</label>
                            <select className="input-field" value={status} onChange={e => setStatus(e.target.value)}>
                                <option value="Interested">Interested (Schedule Meeting)</option>
                                <option value="call-followup">Still Followup</option>
                                <option value="Not Interested">Not Interested</option>
                                <option value="busy">Busy</option>
                                <option value="not answere">Not Answered</option>
                            </select>
                        </div>

                        {status === 'call-followup' && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }} className="fade-in">
                                <div>
                                    <label style={labelStyle}><Calendar size={14} style={{ marginRight: '5px' }} /> Next Date</label>
                                    <input type="date" className="input-field" value={followupDate} onChange={e => setFollowupDate(e.target.value)} required={status === 'call-followup'} />
                                </div>
                                <div>
                                    <label style={labelStyle}><Clock size={14} style={{ marginRight: '5px' }} /> Pref. Time</label>
                                    <input type="time" className="input-field" value={followupTime} onChange={e => setFollowupTime(e.target.value)} required={status === 'call-followup'} />
                                </div>
                            </div>
                        )}

                        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px', height: '50px' }} disabled={submitting}>
                            {submitting ? <Loader size={20} className="spin" /> : <><Save size={18} style={{ marginRight: '10px' }} /> Update Lead Record</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const infoRow = { display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '0.9rem' };
const labelStyle = { display: 'flex', alignItems: 'center', marginBottom: '8px', color: '#64748b', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' };

export default CallFollowupManage;
