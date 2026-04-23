import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import io from 'socket.io-client';
import { Loader, MapPin, Navigation } from 'lucide-react';
import UserHeader from '../components/UserHeader';
import 'leaflet/dist/leaflet.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Custom icons for markers
const executiveIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/61/61168.png', // Or use a local asset
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

// Helper component for smooth marker animation
const AnimatedMarker = ({ position, name, path }) => {
    const [currentPos, setCurrentPos] = useState(position);
    const prevPosRef = useRef(position);
    const animationRef = useRef(null);

    useEffect(() => {
        if (!position) return;

        const startPos = prevPosRef.current;
        const endPos = position;
        const duration = 2000; // 2 seconds animation
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Linear interpolation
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
                    <div>Status: Live</div>
                </Popup>
            </Marker>
            {path && path.length > 1 && (
                <Polyline positions={path} color="#6366f1" weight={4} opacity={0.6} dashArray="5, 10" />
            )}
        </>
    );
};

const LiveTracking = ({ user }) => {
    const [executives, setExecutives] = useState({}); // { userId: { name, pos, path } }
    const [loading, setLoading] = useState(true);
    const socketRef = useRef(null);

    useEffect(() => {
        // 1. Fetch initial status & history for all field executives
        const initTracking = async () => {
            try {
                const res = await fetch(`${API_URL}/api/users/role/Field Executive`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('crm_token')}` }
                });
                const users = await res.json();

                const initialData = {};
                for (const exec of users) {
                    // Fetch history for each
                    const historyRes = await fetch(`${API_URL}/api/users/${exec.UserID}/location-history`, {
                        headers: { Authorization: `Bearer ${localStorage.getItem('crm_token')}` }
                    });
                    const history = await historyRes.json();
                    const path = history.reverse().map(h => [h.Latitude, h.Longitude]);

                    initialData[exec.UserID] = {
                        name: exec.EmployeeName,
                        pos: exec.Latitude ? [exec.Latitude, exec.Longitude] : null,
                        path: path
                    };
                }
                setExecutives(initialData);
                setLoading(false);
            } catch (err) {
                console.error('Failed to init tracking:', err);
                setLoading(false);
            }
        };

        initTracking();

        // 2. Setup Socket
        socketRef.current = io(API_URL);
        socketRef.current.on('connect', () => {
            socketRef.current.emit('join', { userId: user.id || user.UserID, role: user.role });
        });

        socketRef.current.on('locationUpdate', (data) => {
            const { userId, lat, lng } = data;
            setExecutives(prev => {
                const current = prev[userId] || { name: `User ${userId}`, path: [] };
                const newPath = [...current.path, [lat, lng]].slice(-100); // Limit to 100 points
                return {
                    ...prev,
                    [userId]: {
                        ...current,
                        pos: [lat, lng],
                        path: newPath
                    }
                };
            });
        });

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [user]);

    if (loading) {
        return (
            <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
                <Loader size={48} className="animate-spin" color="#6366f1" />
            </div>
        );
    }

    return (
        <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
            <UserHeader user={user} title="Live Fleet Tracking" />

            <div style={{ flex: 1, position: 'relative' }}>
                <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    {Object.entries(executives).map(([id, data]) => (
                        data.pos && (
                            <AnimatedMarker
                                key={id}
                                position={data.pos}
                                name={data.name}
                                path={data.path}
                            />
                        )
                    ))}
                </MapContainer>

                {/* Sidebar Overlay */}
                <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 1000, width: '300px', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '20px', maxHeight: '80vh', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <Navigation size={20} color="#6366f1" />
                        <h3 style={{ margin: 0, color: '#1e293b' }}>Active Fleet</h3>
                    </div>
                    {Object.values(executives).filter(e => e.pos).length === 0 ? (
                        <p style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center' }}>No live executives online</p>
                    ) : (
                        Object.entries(executives).map(([id, data]) => (
                            data.pos && (
                                <div key={id} style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', marginBottom: '8px' }}>
                                    <div style={{ fontWeight: '700', color: '#1e293b' }}>{data.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                                        <MapPin size={12} /> {data.pos[0].toFixed(5)}, {data.pos[1].toFixed(5)}
                                    </div>
                                </div>
                            )
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default LiveTracking;
