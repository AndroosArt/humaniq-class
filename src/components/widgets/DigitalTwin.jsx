import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Mic } from 'lucide-react';

const DigitalTwin = ({ mode = 'reactive', isSpeaking, avatarUrl }) => {
    // Mock Audio Visualizer for Reactive Mode
    const [volume, setVolume] = useState(0);

    useEffect(() => {
        let interval;
        if (mode === 'reactive' && isSpeaking) {
            // Simulate voice amplitude
            interval = setInterval(() => {
                setVolume(Math.random() * 1.5 + 0.5);
            }, 100);
        } else {
            setVolume(1);
        }
        return () => clearInterval(interval);
    }, [mode, isSpeaking]);

    if (mode === 'video') {
        return (
            <div className="relative w-full h-full bg-slate-900 rounded-3xl overflow-hidden flex items-center justify-center group">
                {/* Placeholder for HeyGen Streaming Avatar */}
                <img
                    src={avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher"}
                    alt="Digital Twin"
                    className="w-full h-full object-cover opacity-50 group-hover:opacity-40 transition-opacity"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                    <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 animate-pulse">
                        <Wifi size={32} />
                    </div>
                    <p className="font-bold text-lg">Connecting to Digital Twin...</p>
                    <p className="text-sm text-slate-400">(HeyGen API Integration Required)</p>
                </div>

                {/* Live Indicator */}
                <div className="absolute top-6 right-6 px-3 py-1 bg-red-500/80 backdrop-blur-sm rounded-full text-white text-xs font-bold flex items-center gap-2">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div> LIVE VIDEO
                </div>
            </div>
        );
    }

    // Reactive Mode (Default)
    return (
        <div className="relative w-full h-full flex items-center justify-center">
            {/* The Avatar Image */}
            <div
                className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-white shadow-2xl transition-transform duration-100 ease-out"
                style={{
                    transform: isSpeaking ? `scale(${volume})` : 'scale(1)',
                    boxShadow: isSpeaking ? `0 0 ${volume * 30}px rgba(16, 185, 129, 0.4)` : '0 0 0 rgba(0,0,0,0)'
                }}
            >
                <img
                    src={avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
                    alt="Reactive Avatar"
                    className="w-full h-full object-cover bg-slate-100"
                />

                {/* Speaking Overlay */}
                {isSpeaking && (
                    <div className="absolute inset-0 bg-emerald-500/10 mix-blend-overlay"></div>
                )}
            </div>

            {/* Audio Waves (Decoration) */}
            {isSpeaking && (
                <>
                    <div className="absolute w-[300px] h-[300px] border border-emerald-500/30 rounded-full animate-ping opacity-20"></div>
                    <div className="absolute w-[400px] h-[400px] border border-emerald-500/20 rounded-full animate-ping opacity-10 delay-100"></div>
                </>
            )}

            {/* Status Badge */}
            <div className="absolute bottom-10 px-4 py-2 bg-white/90 backdrop-blur-md rounded-full shadow-sm border border-slate-100 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                <span className="text-xs font-bold text-slate-600">
                    {isSpeaking ? 'Speaking...' : 'Listening'}
                </span>
            </div>
        </div>
    );
};

export default DigitalTwin;
