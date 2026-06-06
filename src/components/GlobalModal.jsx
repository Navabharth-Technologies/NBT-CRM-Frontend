import React, { useState, useEffect } from 'react';
import { Info } from 'lucide-react';

const GlobalModal = () => {
    const [modal, setModal] = useState({ isOpen: false, message: '' });

    useEffect(() => {
        // Override native window.alert globally
        window.alert = (message) => {
            setModal({ isOpen: true, message: String(message) });
        };
    }, []);

    if (!modal.isOpen) return null;

    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100000
        }}>
            <div style={{
                background: 'white', padding: '32px', borderRadius: '24px', width: '90%', maxWidth: '400px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', animation: 'slideIn 0.2s ease-out'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <div style={{ background: '#e0e7ff', color: '#6366f1', padding: '12px', borderRadius: '50%' }}>
                        <Info size={28} />
                    </div>
                    <h2 style={{ fontSize: '1.4rem', color: '#0f172a', margin: 0 }}>Message</h2>
                </div>
                
                <p style={{ color: '#475569', fontSize: '1rem', lineHeight: '1.5', marginBottom: '24px' }}>
                    {modal.message}
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                        onClick={() => setModal({ isOpen: false, message: '' })}
                        style={{ background: '#6366f1', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' }}
                        onMouseEnter={(e) => e.target.style.background = '#4f46e5'}
                        onMouseLeave={(e) => e.target.style.background = '#6366f1'}
                    >
                        OK
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateY(-20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
};

export default GlobalModal;
