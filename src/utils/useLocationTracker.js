import { useEffect, useRef } from 'react';
import io from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'https://monogamy-reforest-boaster.ngrok-free.dev';

const useLocationTracker = (user) => {
    const socketRef = useRef(null);
    const watchIdRef = useRef(null);
    const lastSendRef = useRef(0);

    useEffect(() => {
        if (!user || user.role !== 'Field Executive' || !user.IsOnline) return;

        // 1. Initialize Socket
        socketRef.current = io(API_URL, {
            transports: ['websocket', 'polling']
        });

        socketRef.current.on('connect', () => {
            console.log('[TRACKER] Connected to server');
            socketRef.current.emit('join', { userId: user.id || user.UserID, role: user.role });
        });

        socketRef.current.on('connect_error', (err) => {
            console.error('[TRACKER] Socket error:', err);
        });

        // 2. Start Watching Position
        if ('geolocation' in navigator) {
            watchIdRef.current = navigator.geolocation.watchPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    const now = Date.now();

                    // Throttle: Send every 3 seconds
                    if (now - lastSendRef.current > 3000) {
                        lastSendRef.current = now;
                        socketRef.current.emit('updateLocation', {
                            userId: user.id || user.UserID,
                            lat: latitude,
                            lng: longitude
                        });
                        console.log(`[TRACKER] Sent location: ${latitude}, ${longitude}`);
                    }
                },
                (error) => {
                    console.error('[TRACKER] Geolocation error:', error.message);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                }
            );
        } else {
            console.warn('[TRACKER] Geolocation not supported');
        }

        return () => {
            if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [user?.id, user?.UserID, user?.role, user?.IsOnline]);

    return null;
};

export default useLocationTracker;
