import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    base: './',
    plugins: [react()],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    const normId = id.replace(/\\/g, '/');
                    if (normId.includes('vite/preload-helper') || normId.includes('commonjsHelpers')) {
                        return 'vendor-react';
                    }
                    if (!normId.includes('/node_modules/')) return;
                    if (normId.includes('/node_modules/react/') || normId.includes('/node_modules/react-dom/') || normId.includes('/node_modules/react-router-dom/') || normId.includes('/node_modules/scheduler/')) {
                        return 'vendor-react';
                    }
                    if (normId.includes('/node_modules/recharts/') || normId.includes('/node_modules/d3-') || normId.includes('/node_modules/victory-vendor/')) {
                        return 'vendor-charts';
                    }
                    if (normId.includes('/node_modules/leaflet/') || normId.includes('/node_modules/react-leaflet/') || normId.includes('/node_modules/@react-leaflet/')) {
                        return 'vendor-maps';
                    }
                    if (normId.includes('/node_modules/jspdf/') || normId.includes('/node_modules/jspdf-autotable/')) {
                        return 'vendor-pdf';
                    }
                    if (normId.includes('/node_modules/html2canvas/')) {
                        return 'vendor-canvas';
                    }
                    if (normId.includes('/node_modules/xlsx/')) {
                        return 'vendor-excel';
                    }
                    if (normId.includes('/node_modules/framer-motion/')) {
                        return 'vendor-motion';
                    }
                    if (normId.includes('/node_modules/socket.io-client/') || normId.includes('/node_modules/engine.io-client/')) {
                        return 'vendor-socket';
                    }
                    if (normId.includes('/node_modules/lucide-react/')) {
                        return 'vendor-icons';
                    }
                }
            }
        }
    },
    server: {
        port: 3000,
        host: true,
        allowedHosts: [
            "monogamy-reforest-boaster.ngrok-free.dev"
        ],
        proxy: {
            '/api': {
                target: 'http://127.0.0.1:5001',
                changeOrigin: true,
            },
            '/socket.io': {
                target: 'http://127.0.0.1:5001',
                ws: true,
                changeOrigin: true,
            }
        }
    }
})
