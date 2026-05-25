import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import io from 'socket.io-client';
import { Loader, MapPin, Navigation, ChevronLeft, User, ShieldCheck, Clock } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import 'leaflet/dist/leaflet.css';

const API_URL = import.meta.env.VITE_API_URL || '';

const formatDateTime = (dateVal) => {
    if (!dateVal) return 'N/A';
    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return dateVal;
    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });
};

const executiveIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/61/61168.png',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

const AnimatedMarker = ({ position, name, employeeId, path }) => {
    const [currentPos, setCurrentPos] = useState(position);
    const prevPosRef = useRef(position);
    const animationRef = useRef(null);

    useEffect(() => {
        if (!position) return;
        const startPos = prevPosRef.current;
        const endPos = position;
        const duration = 2000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const lat = startPos[0] + (endPos[0] - startPos[0]) * progress;
            const lng = startPos[1] + (endPos[1] - startPos[1]) * progress;
            setCurrentPos([lat, lng]);
            if (progress < 1) {
                animationRef.current = requestAnimationFrame(animate);
            } else {
                prevPosRef.current = endPos;
            }
        };
        animationRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationRef.current);
    }, [position]);

    return (
        <>
            <Marker position={currentPos} icon={executiveIcon}>
                <Popup>
                    <div style={{ fontWeight: 'bold' }}>{name}</div>
                    {employeeId && <div style={{ fontSize: '0.85rem', color: '#64748b', margin: '2px 0' }}>ID: {employeeId}</div>}
                    <div style={{ fontSize: '0.8rem', color: '#6366f1' }}>Live Tracking Active</div>
                </Popup>
            </Marker>
            {path && path.length > 1 && (
                <Polyline positions={path} color="#6366f1" weight={4} opacity={0.4} dashArray="10, 10" />
            )}
        </>
    );
};

// Helper component to auto-focus map
const MapFocus = ({ position }) => {
    const map = useMap();
    useEffect(() => {
        if (position) map.setView(position, 15, { animate: true });
    }, [position, map]);
    return null;
};

const LiveTracking = ({ user }) => {
    const [executives, setExecutives] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState(null);
    const socketRef = useRef(null);

    useEffect(() => {
        const initTracking = async () => {
            try {
                const res = await fetch(`${API_URL}/api/users/role/Field Executive`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token')}` }
                });
                if (!res.ok) throw new Error('Failed to fetch executives');
                const users = await res.json();

                const initialData = {};
                for (const exec of users) {
                    initialData[exec.UserID] = {
                        id: exec.UserID,
                        name: exec.EmployeeName,
                        phone: exec.Phone || 'N/A',
                        employeeId: exec.EmployeeID,
                        isOnline: exec.IsOnline,
                        pos: (exec.Latitude !== null && exec.Latitude !== undefined && exec.Latitude !== 0) ? [parseFloat(exec.Latitude), parseFloat(exec.Longitude)] : null,
                        lastUpdate: exec.LastLocationUpdate ? new Date(exec.LastLocationUpdate).toLocaleTimeString() : null,
                        lastOfflineTime: exec.LastOfflineTime || exec.LastLocationUpdate || null,
                        path: []
                    };
                }
                setExecutives(initialData);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };

        initTracking();

        socketRef.current = io(API_URL, {
            transports: ['websocket', 'polling']
        });
        socketRef.current.on('connect', () => {
            socketRef.current.emit('join', { userId: user.id || user.UserID, role: user.role });
        });
        socketRef.current.on('connect_error', (err) => {
            console.error('[LIVE TRACKING] Socket error:', err);
        });

        socketRef.current.on('locationUpdate', (data) => {
            const { userId, lat, lng } = data;
            setExecutives(prev => {
                const current = prev[userId] || { name: 'Unknown', path: [] };
                if (!lat || !lng) return prev;
                const newPath = [...(current.path || []), [lat, lng]].slice(-100);
                return {
                    ...prev,
                    [userId]: {
                        ...current,
                        pos: [lat, lng],
                        path: newPath,
                        isOnline: true,
                        lastUpdate: new Date().toLocaleTimeString()
                    }
                };
            });
        });

        socketRef.current.on('executiveStatusChange', (data) => {
            const { userId, status, time } = data;
            setExecutives(prev => {
                if (!prev[userId]) return prev;
                return {
                    ...prev,
                    [userId]: { 
                        ...prev[userId], 
                        isOnline: status === 'Online',
                        lastOfflineTime: status === 'Offline' ? (time || new Date().toISOString()) : prev[userId].lastOfflineTime
                    }
                };
            });
        });

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [user]);

    if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader size={48} className="spin" color="#6366f1" /></div>;

    const activeList = Object.values(executives);
    const selectedData = selectedId ? executives[selectedId] : null;

    return (
        <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
            <UserHeader user={user} title="Live Tracking Center" />

            <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
                {!selectedId ? (
                    <div className="fade-in">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                            <div style={{ padding: '12px', background: '#6366f1', borderRadius: '12px', color: 'white' }}><Navigation size={24} /></div>
                            <div>
                                <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Field Executives</h1>
                                <p style={{ color: '#64748b', margin: '4px 0 0 0' }}>Select an executive to view their live location</p>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                            {activeList.map(exec => (
                                <div
                                    key={exec.id}
                                    onClick={() => setSelectedId(exec.id)}
                                    className="glass-card"
                                    style={{
                                        padding: '24px',
                                        cursor: 'pointer',
                                        transition: '0.3s',
                                        border: exec.isOnline ? '2px solid #10b981' : '1px solid #e2e8f0',
                                        position: 'relative'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                                        <div style={{ width: '48px', height: '48px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
                                            <User size={24} />
                                        </div>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.7rem',
                                            fontWeight: '800',
                                            background: exec.isOnline ? '#dcfce7' : '#f1f5f9',
                                            color: exec.isOnline ? '#166534' : '#64748b'
                                        }}>
                                            {exec.isOnline ? 'LIVE NOW' : 'OFFLINE'}
                                        </span>
                                    </div>
                                    <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem' }}>{exec.name}</h3>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>ID: {exec.employeeId}</p>

                                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b' }}>
                                            < ShieldCheck size={14} /> Assigned Region: Main City
                                        </div>
                                        {(exec.isOnline ? exec.lastUpdate : exec.lastOfflineTime) && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: exec.isOnline ? '#10b981' : '#64748b', fontWeight: 'bold' }}>
                                                <Clock size={14} /> {exec.isOnline ? 'Last Update' : 'Last Seen'}: {exec.isOnline ? exec.lastUpdate : formatDateTime(exec.lastOfflineTime)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                            <button
                                onClick={() => setSelectedId(null)}
                                className="btn-secondary"
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', width: 'fit-content' }}
                            >
                                <ChevronLeft size={20} /> Back to List
                            </button>
                             <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <h2 style={{ margin: 0 }}>Tracking: {selectedData?.name} <span style={{ fontSize: '1.1rem', color: '#64748b', fontWeight: '500', marginLeft: '6px' }}>(ID: {selectedData?.employeeId || 'N/A'})</span></h2>
                                <span style={{
                                    padding: '4px 10px',
                                    borderRadius: '12px',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    background: selectedData?.isOnline ? '#dcfce7' : '#fee2e2',
                                    color: selectedData?.isOnline ? '#166534' : '#991b1b'
                                }}>
                                    {selectedData?.isOnline ? 'LIVE' : 'OFFLINE'}
                                </span>
                            </div>
                        </div>

                        <div style={{ flex: 1, borderRadius: '24px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', position: 'relative' }}>
                            {!selectedData?.pos ? (
                                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
                                    {selectedData?.isOnline ? (
                                        <>
                                            <Loader size={32} className="spin" color="#6366f1" style={{ marginBottom: '15px' }} />
                                            <p style={{ color: '#94a3b8' }}>Getting live coordinates for {selectedData?.name}...</p>
                                        </>
                                    ) : (
                                        <>
                                            <MapPin size={48} color="#cbd5e1" style={{ marginBottom: '15px' }} />
                                            <p style={{ color: '#94a3b8' }}>No location data available for {selectedData?.name}</p>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <div style={{ height: '100%', width: '100%', position: 'relative' }}>
                                    <MapContainer center={selectedData.pos} zoom={15} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OSM' />
                                        <AnimatedMarker position={selectedData.pos} name={selectedData.name} employeeId={selectedData.employeeId} path={selectedData.path} />
                                        <MapFocus position={selectedData.pos} />
                                    </MapContainer>
                                    
                                    {(selectedData.isOnline ? selectedData.lastUpdate : selectedData.lastOfflineTime) && (
                                        <div style={{ 
                                            position: 'absolute', 
                                            top: '20px', 
                                            right: '20px', 
                                            zIndex: 1000, 
                                            background: 'rgba(255,255,255,0.9)', 
                                            backdropFilter: 'blur(10px)',
                                            padding: '10px 15px', 
                                            borderRadius: '12px', 
                                            boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                                            border: '1px solid rgba(0,0,0,0.05)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontSize: '0.85rem',
                                            color: '#1e293b'
                                        }}>
                                            <Clock size={16} color="#6366f1" />
                                            <span>{selectedData.isOnline ? 'Updated at' : 'Last seen'}: <b>{selectedData.isOnline ? selectedData.lastUpdate : formatDateTime(selectedData.lastOfflineTime)}</b></span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                .fade-in { animation: fadeIn 0.4s ease-out; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .glass-card:hover { transform: translateY(-5px); box-shadow: 0 20px 40px rgba(0,0,0,0.1); border-color: #6366f1; }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default LiveTracking;
