import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit, Search, Loader, RefreshCw, FileText, Upload, ArrowLeft, Calendar, Trash2, AlertTriangle, CheckSquare, Square } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import { stripEmojis } from '../utils/stringUtils';
import { useDraggableScroll } from '../hooks/useDraggableScroll';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const statusColors = {
    'Interested': { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' },
    'Not Interested': { bg: 'rgba(239,68,68,0.12)', color: '#f87171' },
    'Follow-up': { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    'Call Follow-up': { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
    'meetingFollowup': { bg: 'rgba(99,102,241,0.15)', color: '#6366f1' },
    'Busy': { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' },
    'Hold': { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    'Switch Off': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'Speaking with Someone Else': { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' },
    'Speaking to Someone Else': { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' },
    'Incoming Not Available': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'Incoming Call Not Available': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'Not Answering': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'Not Answered': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'Processing': { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' },
    'Out of Service': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'Invalid': { bg: 'rgba(239,68,68,0.08)', color: '#ef4444' },
    'not available': { bg: 'rgba(100,116,139,0.12)', color: '#64748b' },
    'Quotation': { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
    'Quotation Needed': { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    'Meeting Done': { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
    'Meeting Attended': { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' },
    'Meeting Follow-up': { bg: 'rgba(99,102,241,0.15)', color: '#6366f1' },
    'Meeting Followup': { bg: 'rgba(99,102,241,0.15)', color: '#6366f1' },
};

const canonicalStatuses = [
    'Interested',
    'Not Interested',
    'Invalid',
    'Busy',
    'Hold',
    'Switch Off',
    'Speaking with Someone Else',
    'Incoming Not Available',
    'Not Answering',
    'Follow-up',
    'Processing',
    'Out of Service'
];

const getCanonicalStatus = (status) => {
    const s = (status || '').trim().toLowerCase();
    if (s === 'interested') return 'Interested';
    if (s === 'not interested') return 'Not Interested';
    if (s === 'invalid') return 'Invalid';
    if (s === 'busy') return 'Busy';
    if (s === 'hold') return 'Hold';
    if (s === 'switch off' || s === 'swiched off') return 'Switch Off';
    if (s === 'speaking with someone else' || s === 'speaking to someone else' || s === 'busy to speaking wth someone else') return 'Speaking with Someone Else';
    if (s === 'incoming not available' || s === 'incoming call not available' || s === 'no incoming' || s === 'incoming cl not available') return 'Incoming Not Available';
    if (s === 'not answering' || s === 'not answered') return 'Not Answering';
    if (s === 'follow-up' || s === 'call follow-up' || s === 'followup' || s === 'call followup' || s === 'follow up') return 'Follow-up';
    if (s === 'processing') return 'Processing';
    if (s === 'out of service' || s === 'out of services') return 'Out of Service';
    return status;
};

const LeadList = ({ user, isMyCreated }) => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');
    const [viewFilter, setViewFilter] = useState('All');
    const [dateFilter, setDateFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [importing, setImporting] = useState(false);
    const [selectedLeads, setSelectedLeads] = useState([]);
    const [selectMode, setSelectMode] = useState(false);
    const [deletingSelected, setDeletingSelected] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Drag to scroll refs
    const { ref: tableContainerRef, isDragging, handleMouseDown, handleMouseLeave, handleMouseUp, handleMouseMove } = useDraggableScroll();

    const fetchLeads = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/leads`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}` }
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(`Failed to fetch leads: ${res.status} ${text}`);
            }
            setLeads(await res.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.name.toLowerCase().endsWith('.csv')) {
            alert('Please select a valid CSV file (ending in .csv).');
            e.target.value = '';
            return;
        }

        const confirm = window.confirmDialog
            ? await window.confirmDialog(`Are you sure you want to import leads from "${file.name}"?`, 'Import', 'Cancel')
            : window.confirm(`Are you sure you want to import leads from "${file.name}"?`);

        if (!confirm) {
            e.target.value = '';
            return;
        }

        setImporting(true);

        try {
            // Read CSV file locally to bypass content:// URI fetch issues on Capacitor/Android and file path issues in Electron
            const csvText = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (event) => resolve(event.target.result);
                reader.onerror = (err) => reject(err);
                reader.readAsText(file);
            });

            const res = await fetch(`${API_URL}/api/leads/import`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: JSON.stringify({ csvText, filename: file.name })
            });

            const text = await res.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch (err) {
                throw new Error(`Server returned an invalid response (not JSON). Response snippet: "${text.substring(0, 100)}"`);
            }

            if (!res.ok) throw new Error(data.message || 'Import failed');

            alert(data.message);
            fetchLeads();
        } catch (err) {
            alert(err.message);
        } finally {
            setImporting(false);
            e.target.value = '';
        }
    };

    const toggleSelectLead = (leadId) => {
        setSelectedLeads(prev =>
            prev.includes(leadId) ? prev.filter(id => id !== leadId) : [...prev, leadId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedLeads.length === filtered.length) {
            setSelectedLeads([]);
        } else {
            setSelectedLeads(filtered.map(l => l.LeadID));
        }
    };

    const handleDeleteSelected = async () => {
        setShowDeleteModal(false);
        setDeletingSelected(true);
        try {
            const res = await fetch(`${API_URL}/api/leads/bulk-delete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('crm_token') || ''}`
                },
                body: JSON.stringify({ leadIds: selectedLeads })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Delete failed');
            alert(data.message);
            setSelectedLeads([]);
            setSelectMode(false);
            fetchLeads();
        } catch (err) {
            alert(err.message);
        } finally {
            setDeletingSelected(false);
        }
    };

    useEffect(() => { fetchLeads(); }, []);

    const filtered = leads.filter(l => {
        const matchesSearch = l.FullName?.toLowerCase().includes(search.toLowerCase()) ||
            (l.Phone && String(l.Phone).toLowerCase().includes(search.toLowerCase())) ||
            l.CompanyName?.toLowerCase().includes(search.toLowerCase()) ||
            l.ServiceInterested?.toLowerCase().includes(search.toLowerCase());

        const matchesRole = roleFilter === 'All' || l.CreatorRole === roleFilter;

        let matchesView = true;
        if (viewFilter === 'Attained Meeting') {
            matchesView = l.Status === 'Meeting Attended' || l.Status === 'Quotation' || l.MeetingFollowupDate;
        } else if (viewFilter === 'Created Leads') {
            matchesView = l.CreatorRole === 'Team Lead';
        } else if (viewFilter === "Executive's Leads") {
            matchesView = l.CreatorRole === 'Call Executive' || l.CreatorRole === 'Field Executive';
        }

        // Field Executives: Only show meeting-related leads in this view, unless viewing their created leads
        if (!isMyCreated && user?.role === 'Field Executive') {
            // Exclude leads created by this user from the Assigned Meetings view
            if (String(l.CreatedBy) === String(user?.id || user?.UserID)) {
                return false;
            }

            const callStatuses = ['Follow-up', 'Call Follow-up', 'Busy', 'Not Answered', 'Not Answering', 'Invalid', 'Speaking to Someone Else', 'Speaking with Someone Else', 'Out of Service', 'Incoming Call Not Available', 'Incoming Not Available', 'Switch Off', 'Hold', 'Processing'];
            if (callStatuses.includes(l.Status)) {
                return false;
            }
        }

        if (isMyCreated && String(l.CreatedBy) !== String(user?.id || user?.UserID)) {
            return false;
        }

        let matchesDate = true;
        if (dateFilter && l.CreatedAt) {
            const leadDateObj = new Date(l.CreatedAt);
            const offset = leadDateObj.getTimezoneOffset();
            const localDateObj = new Date(leadDateObj.getTime() - (offset * 60 * 1000));
            const localDateStr = localDateObj.toISOString().split('T')[0];
            matchesDate = localDateStr === dateFilter;
        }

        const matchesStatus = statusFilter === 'All' || getCanonicalStatus(l.Status) === statusFilter;

        return matchesSearch && matchesRole && matchesView && matchesDate && matchesStatus;
    });

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', width: '100vw', overflowX: 'hidden' }}>
            <UserHeader user={user} title={isMyCreated ? 'My Created Leads' : 'Lead Management'} />

            <div className="page-main-container" style={{ maxWidth: '100%', boxSizing: 'border-box' }}>
                <button 
                    onClick={() => navigate('/dashboard')} 
                    className="btn-secondary" 
                    style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', width: 'fit-content' }}
                >
                    <ArrowLeft size={18} /> Back to Dashboard
                </button>
                <header className="responsive-header">
                    <h1>{user?.role === 'Field Executive' && !isMyCreated ? 'Assigned Meetings Leads' : (isMyCreated ? 'My Created Leads' : 'Lead Database')}
                        <span style={{ fontSize: '0.9rem', color: '#64748b', marginLeft: '12px', fontWeight: '500' }}>{filtered.length} total</span>
                    </h1>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <button onClick={fetchLeads} style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.3)', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                            <RefreshCw size={16} />
                        </button>
                        <button className="btn-primary" onClick={() => navigate('/leads/new?from=leads', { state: { from: '/leads' } })}>+ New Lead</button>
                        {user?.role === 'Call Executive' && (
                            <div style={{ position: 'relative', overflow: 'hidden', display: 'inline-block' }}>
                                <input
                                    type="file"
                                    id="csvImport"
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        opacity: 0,
                                        cursor: importing ? 'not-allowed' : 'pointer',
                                        zIndex: 10,
                                        pointerEvents: importing ? 'none' : 'auto'
                                    }}
                                    onChange={handleImport}
                                />
                                <button
                                    disabled={importing}
                                    style={{
                                        background: 'rgba(16,185,129,0.1)',
                                        color: '#10b981',
                                        border: '1px solid rgba(16,185,129,0.3)',
                                        padding: '10px 16px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        fontWeight: '600'
                                    }}
                                >
                                    {importing ? <Loader size={16} className="spin" /> : <Upload size={16} />}
                                    {importing ? 'Importing...' : 'Import CSV'}
                                </button>
                            </div>
                        )}
                        <button
                            onClick={() => { setSelectMode(!selectMode); setSelectedLeads([]); }}
                            style={{
                                background: selectMode ? 'rgba(239,68,68,0.1)' : 'rgba(100,116,139,0.1)',
                                color: selectMode ? '#ef4444' : '#64748b',
                                border: `1px solid ${selectMode ? 'rgba(239,68,68,0.3)' : 'rgba(100,116,139,0.2)'}`,
                                padding: '10px 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontWeight: '600',
                                fontSize: '0.85rem'
                            }}
                        >
                            {selectMode ? <><Square size={16} /> Cancel</> : <><CheckSquare size={16} /> Select</>}
                        </button>
                    </div>
                </header>

                {/* Role Filter Tabs - Only visible to Admin */}
                {user?.role === 'Admin' && (
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }} className="fade-in">
                        {['All', 'Call Executive', 'Field Executive', 'Team Lead'].map(role => (
                            <button
                                key={role}
                                onClick={() => setRoleFilter(role)}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '20px',
                                    border: '1px solid',
                                    borderColor: roleFilter === role ? '#6366f1' : 'rgba(148, 163, 184, 0.2)',
                                    background: roleFilter === role ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                                    color: roleFilter === role ? '#6366f1' : '#94a3b8',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}
                            >
                                {role === 'All' ? 'All Leads' : role}
                            </button>
                        ))}
                    </div>
                )}

                {/* Search Bar, Date Filter, and Status Filter */}
                <div className="responsive-filter-bar" style={{ marginBottom: '30px' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
                        <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                        <input
                            className="search-input"
                            placeholder="Search leads by name, phone, company, or service..."
                            value={search}
                            onChange={e => setSearch(stripEmojis(e.target.value))}
                            autoComplete="off"
                        />
                    </div>
                    <div style={{ minWidth: '180px' }}>
                        <select
                            className="input-field"
                            style={{ width: '100%', boxSizing: 'border-box', cursor: 'pointer', background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            {(() => {
                                const rawStatuses = leads.map(l => l.Status).filter(Boolean);
                                const normalizedSet = new Set(rawStatuses.map(getCanonicalStatus));
                                normalizedSet.add('Hold');
                                const sorted = Array.from(normalizedSet).sort((a, b) => {
                                    const idxA = canonicalStatuses.indexOf(a);
                                    const idxB = canonicalStatuses.indexOf(b);
                                    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                                    if (idxA !== -1) return -1;
                                    if (idxB !== -1) return 1;
                                    return a.localeCompare(b);
                                });
                                return ['All', ...sorted].map(s => (
                                    <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
                                ));
                            })()}
                        </select>
                    </div>
                    <div style={{ position: 'relative', minWidth: '185px' }}>
                        <Calendar size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', pointerEvents: 'none' }} />
                        <input
                            type="date"
                            className="input-field"
                            style={{ width: '100%', boxSizing: 'border-box', paddingLeft: '44px', background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
                            value={dateFilter}
                            onChange={e => setDateFilter(e.target.value)}
                        />
                    </div>
                </div>

                {/* Sub-Filters below search bar - Only visible for Team Lead */}
                {user?.role === 'Team Lead' && (
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }} className="fade-in">
                        {['All', 'Attained Meeting', 'Created Leads', "Executive's Leads"].map(filter => (
                            <button
                                key={filter}
                                onClick={() => setViewFilter(filter)}
                                style={{
                                    padding: '8px 18px',
                                    borderRadius: '12px',
                                    border: '1px solid',
                                    borderColor: viewFilter === filter ? '#6366f1' : 'rgba(226, 232, 240, 0.8)',
                                    background: viewFilter === filter ? 'rgba(99, 102, 241, 0.08)' : 'white',
                                    color: viewFilter === filter ? '#6366f1' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    transition: 'all 0.2s ease',
                                    boxShadow: viewFilter === filter ? '0 2px 8px rgba(99, 102, 241, 0.1)' : 'none'
                                }}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                )}

                {error && (
                    <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px' }}>
                        ⚠️ {error} — <button onClick={fetchLeads} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Retry</button>
                    </div>
                )}

                <div 
                    ref={tableContainerRef}
                    className="glass-card responsive-table-container hide-scrollbar" 
                    style={{ 
                        padding: '0', 
                        overflowX: 'auto', 
                        width: '100%', 
                        maxWidth: '100%', 
                        cursor: isDragging ? 'grabbing' : 'grab' 
                    }}
                    onMouseDown={handleMouseDown}
                    onMouseLeave={handleMouseLeave}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                >
                    {loading ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                            <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} /> Loading leads...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                            {search ? `No leads matching "${search}"` : 'No leads yet. Create your first lead!'}
                        </div>
                    ) : (
                        <table style={{ width: '100%', minWidth: user?.role === 'Admin' ? '1650px' : '1150px', borderCollapse: 'collapse', textAlign: 'left', userSelect: isDragging ? 'none' : 'auto' }}>
                            <thead style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                <tr style={{ color: '#1e293b', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase' }}>
                                    {selectMode && (
                                        <th style={{ padding: '16px 12px', width: '40px', textAlign: 'center' }}>
                                            <input
                                                type="checkbox"
                                                checked={filtered.length > 0 && selectedLeads.length === filtered.length}
                                                onChange={toggleSelectAll}
                                                style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#6366f1' }}
                                            />
                                        </th>
                                    )}
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>S.No</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Name</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Phone</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Location</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Email</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Company</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Service</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Created By</th>
                                    {user?.role === 'Admin' && (
                                        <>
                                            <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Assigned By (TL)</th>
                                            <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Assigned To (FE)</th>
                                            <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Meeting Done By</th>
                                            <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Finalized By (TL)</th>
                                        </>
                                    )}
                                    {user?.role === 'Field Executive' && (
                                        <>
                                            <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Meeting Date</th>
                                            <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Meeting Time</th>
                                        </>
                                    )}
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Status</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>Created At</th>
                                    <th style={{ padding: '16px 20px', whiteSpace: 'nowrap', textAlign: 'center' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((lead, i) => {
                                    const sc = statusColors[getCanonicalStatus(lead.Status)] || { bg: 'rgba(99,102,241,0.12)', color: '#6366f1' };
                                    return (
                                        <tr key={lead.LeadID} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: '0.15s', background: selectedLeads.includes(lead.LeadID) ? 'rgba(99,102,241,0.06)' : 'transparent' }}
                                            onMouseEnter={e => { if (!selectedLeads.includes(lead.LeadID)) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                                            onMouseLeave={e => { if (!selectedLeads.includes(lead.LeadID)) e.currentTarget.style.background = 'transparent'; }}
                                        >
                                            {selectMode && (
                                                <td style={{ padding: '16px 12px', textAlign: 'center', width: '40px' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedLeads.includes(lead.LeadID)}
                                                        onChange={() => toggleSelectLead(lead.LeadID)}
                                                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#6366f1' }}
                                                    />
                                                </td>
                                            )}
                                            <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{i + 1}</td>
                                            <td style={{ padding: '16px 20px', fontWeight: '800', color: '#0f172a', whiteSpace: 'nowrap' }}>{lead.FullName}</td>
                                            <td style={{ padding: '16px 20px', color: '#64748b', whiteSpace: 'nowrap' }}>{lead.Phone || 'N/A'}</td>
                                            <td style={{ padding: '16px 20px', color: '#64748b', whiteSpace: 'nowrap' }}>{lead.Address || 'N/A'}</td>
                                            <td style={{ padding: '16px 20px', color: '#64748b', whiteSpace: 'nowrap' }}>{lead.Email || 'N/A'}</td>
                                            <td style={{ padding: '16px 20px', color: '#1e293b', fontWeight: '800', whiteSpace: 'nowrap' }}>{lead.CompanyName || 'N/A'}</td>
                                            <td style={{ padding: '16px 20px', color: '#4f46e5', fontWeight: '800', whiteSpace: 'nowrap' }}>{lead.ServiceInterested || 'N/A'}</td>
                                            <td style={{ padding: '16px 20px', color: '#6366f1', fontWeight: '600', whiteSpace: 'nowrap' }}>{lead.CreatorName || 'N/A'}</td>
                                            {user?.role === 'Admin' && (
                                                <>
                                                    <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{lead.AssignedByName || 'N/A'}</td>
                                                    <td style={{ padding: '16px 20px', color: '#10b981', fontWeight: '500', whiteSpace: 'nowrap' }}>{lead.AssignedToName ? `${lead.AssignedToName} ${lead.AssignedToEmpID ? `(${lead.AssignedToEmpID})` : ''}` : 'N/A'}</td>
                                                    <td style={{ padding: '16px 20px', color: '#6366f1', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{lead.MeetingDoneByName || 'N/A'}</td>
                                                    <td style={{ padding: '16px 20px', color: '#f59e0b', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{lead.QuotationUploadedByName || 'N/A'}</td>
                                                </>
                                            )}
                                            {user?.role === 'Field Executive' && (
                                                <>
                                                    <td style={{ padding: '16px 20px', color: '#0f172a', fontWeight: '700', whiteSpace: 'nowrap' }}>
                                                        {(() => {
                                                            const mDate = (lead.Status === 'meetingFollowup' || lead.Status === 'Meeting Follow-up' || lead.Status === 'Meeting Followup')
                                                                ? (lead.MeetingFollowupDate || lead.MeetingDate)
                                                                : (lead.MeetingDate || lead.MeetingFollowupDate);
                                                            return mDate ? new Date(mDate).toLocaleDateString('en-GB') : 'N/A';
                                                        })()}
                                                    </td>
                                                    <td style={{ padding: '16px 20px', color: '#0f172a', fontWeight: '700', whiteSpace: 'nowrap' }}>
                                                        {(() => {
                                                            return (lead.Status === 'meetingFollowup' || lead.Status === 'Meeting Follow-up' || lead.Status === 'Meeting Followup')
                                                                ? (lead.MeetingFollowupTime || lead.MeetingTime || 'N/A')
                                                                : (lead.MeetingTime || lead.MeetingFollowupTime || 'N/A');
                                                        })()}
                                                    </td>
                                                </>
                                            )}
                                            <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>
                                                <span style={{ padding: '4px 12px', background: sc.bg, color: sc.color, borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700' }}>
                                                    {getCanonicalStatus(lead.Status)}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px 20px', color: '#334155', fontWeight: '700', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                                                {lead.CreatedAt ? new Date(lead.CreatedAt).toLocaleDateString('en-GB') : 'N/A'}
                                            </td>
                                            <td style={{ padding: '16px 20px', whiteSpace: 'nowrap', textAlign: 'center' }}>
                                                <div style={{ display: 'inline-flex', gap: '12px', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Eye
                                                        size={17}
                                                        style={{ cursor: 'pointer', color: '#6366f1' }}
                                                        onClick={() => navigate(`/leads/${lead.LeadID}`, { 
                                                            state: { 
                                                                from: isMyCreated ? '/leads/my-created' : '/leads', 
                                                                label: isMyCreated ? 'My Created Leads' : 'Leads'
                                                            } 
                                                        })}
                                                        title="View Details"
                                                    />
                                                    {user?.role === 'Admin' && (
                                                        <FileText
                                                            size={17}
                                                            style={{ cursor: 'pointer', color: '#10b981' }}
                                                            onClick={() => navigate(`/leads/manage/${lead.LeadID}`, { 
                                                                state: { 
                                                                    from: isMyCreated ? '/leads/my-created' : '/leads', 
                                                                    label: isMyCreated ? 'My Created Leads' : 'Leads'
                                                                } 
                                                            })}
                                                            title="Manage Lead"
                                                        />
                                                    )}
                                                    {user?.role === 'Field Executive' && (
                                                        ['Interested', 'Meeting Follow-up', 'Meeting Followup', 'meetingFollowup'].includes(lead.Status) ? (
                                                            <FileText
                                                                size={17}
                                                                style={{ cursor: 'pointer', color: '#10b981' }}
                                                                onClick={() => navigate(`/leads/manage/${lead.LeadID}`, { 
                                                                    state: { 
                                                                        from: isMyCreated ? '/leads/my-created' : '/leads', 
                                                                        label: isMyCreated ? 'My Created Leads' : (user?.role === 'Field Executive' ? 'Assigned Meetings Leads' : 'Leads')
                                                                    } 
                                                                })}
                                                                title="Manage Lead"
                                                            />
                                                        ) : (
                                                            !['Paid'].includes(lead.Status) && (
                                                                <Edit
                                                                    size={17}
                                                                    style={{ cursor: 'pointer', color: '#f59e0b' }}
                                                                    onClick={() => navigate(`/leads/call-manage/${lead.LeadID}`, { state: { from: isMyCreated ? '/leads/my-created' : '/leads', label: isMyCreated ? 'My Created Leads' : 'Leads' } })}
                                                                    title="Repeat Call Action"
                                                                />
                                                            )
                                                        )
                                                    )}
                                                    {user?.role === 'Call Executive' && !['Paid'].includes(lead.Status) && (
                                                        <Edit
                                                            size={17}
                                                            style={{ cursor: 'pointer', color: '#f59e0b' }}
                                                            onClick={() => navigate(`/leads/call-manage/${lead.LeadID}`, { state: { from: isMyCreated ? '/leads/my-created' : '/leads', label: isMyCreated ? 'My Created Leads' : 'Leads' } })}
                                                            title="Repeat Call Action"
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Floating Action Bar for Selected Leads */}
            {selectMode && selectedLeads.length > 0 && (
                <div style={{
                    position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
                    background: '#1e293b', color: 'white', padding: '14px 28px', borderRadius: '16px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: '20px',
                    zIndex: 99999, animation: 'slideUp 0.25s ease-out'
                }}>
                    <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>
                        {selectedLeads.length} lead{selectedLeads.length > 1 ? 's' : ''} selected
                    </span>
                    <button
                        onClick={() => setShowDeleteModal(true)}
                        disabled={deletingSelected}
                        style={{
                            background: '#ef4444', color: 'white', border: 'none', padding: '10px 20px',
                            borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', display: 'flex',
                            alignItems: 'center', gap: '8px', fontSize: '0.9rem'
                        }}
                    >
                        {deletingSelected ? <Loader size={16} className="spin" /> : <Trash2 size={16} />}
                        {deletingSelected ? 'Deleting...' : 'Delete Selected'}
                    </button>
                    <button
                        onClick={() => { setSelectedLeads([]); setSelectMode(false); }}
                        style={{
                            background: 'rgba(255,255,255,0.15)', color: 'white', border: 'none', padding: '10px 16px',
                            borderRadius: '10px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem'
                        }}
                    >
                        Cancel
                    </button>
                </div>
            )}

            {/* Delete Selected Confirmation Modal */}
            {showDeleteModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100000
                }}>
                    <div style={{
                        background: 'white', padding: '36px', borderRadius: '24px', width: '90%', maxWidth: '420px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                            <div style={{ background: '#fee2e2', color: '#ef4444', padding: '12px', borderRadius: '50%', flexShrink: 0 }}>
                                <AlertTriangle size={26} />
                            </div>
                            <h2 style={{ fontSize: '1.3rem', color: '#0f172a', margin: 0 }}>Delete Selected Leads</h2>
                        </div>
                        <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
                            Are you sure you want to <strong>permanently delete {selectedLeads.length} lead{selectedLeads.length > 1 ? 's' : ''}</strong>? This action cannot be undone and will remove all associated meetings and payments.
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: '600', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteSelected}
                                style={{ background: '#ef4444', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <Trash2 size={16} /> Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateX(-50%) translateY(20px); }
                    to { opacity: 1; transform: translateX(-50%) translateY(0); }
                }
            `}</style>
        </div>
    );
};

const detailLabel = { display: 'block', fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' };
const detailValue = { fontSize: '0.95rem', color: '#1e293b', fontWeight: '500' };

export default LeadList;
