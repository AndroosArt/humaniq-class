import React, { useState } from 'react';
import {
    BookOpen, Lightbulb, Mail, Heart, Settings, LogOut, ChevronLeft, ArrowRight, CheckCircle2,
    Clock, AlertCircle, Layers, Compass, Paperclip, Loader2, Send, MonitorPlay, X, Key, ShieldCheck, Crown
} from 'lucide-react';
import UnifiedPulseWidget, { MiniPulseWidget } from '../widgets/UnifiedPulseWidget';
import GoalsWidget from '../widgets/GoalsWidget';
import PricingModal from '../widgets/PricingModal';
import DigitalTwin from '../widgets/DigitalTwin';
import { redactionService } from '../../services/RedactionService';
import { useAuth } from '@clerk/clerk-react';
import { AppContent } from '../../config/AppContent';

// --- CONSTANTS ---
const GEM_REGISTRY = AppContent.agents;

const MODES = Object.keys(AppContent.agents).reduce((acc, key) => {
    acc[key] = {
        icon: AppContent.agents[key].icon,
        label: AppContent.agents[key].label
    };
    return acc;
}, {});


// --- UTILITIES ---
const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const selectedVoice = voices.find(v => v.lang.includes('en')) || voices[0];
        if (selectedVoice) utterance.voice = selectedVoice;
        window.speechSynthesis.speak(utterance);
    }, 800);
};

const playChime = () => {
    const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
    audio.volume = 0.3;
    audio.play().catch(e => { });
};

function SettingsModal({ onClose }) {
    const [newStudent, setNewStudent] = useState('');

    const handleAddStudent = () => {
        if (newStudent) {
            redactionService.registerStudent(newStudent);
            setNewStudent('');
        }
    };

    return (
        <div className="absolute top-20 left-16 z-50 w-80 bg-white/95 backdrop-blur-xl p-6 rounded-2xl border border-amber-100 shadow-2xl animate-in fade-in slide-in-from-left-2">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Settings size={16} className="text-amber-500" /> Configuration
            </h3>
            <div className="space-y-6">
                {/* Privacy Section */}
                <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block flex items-center gap-1">
                        <ShieldCheck size={12} className="text-emerald-500" /> Privacy Map (Redaction)
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newStudent}
                            onChange={(e) => setNewStudent(e.target.value)}
                            placeholder="Add Student Name..."
                            className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <button onClick={handleAddStudent} className="px-3 py-2 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600">
                            Add
                        </button>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Names added here are replaced with pseudonyms before sending to AI.</p>
                </div>

                <button
                    onClick={onClose}
                    className="w-full py-2 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-700 transition-colors"
                >
                    Done
                </button>
            </div>
        </div>
    );
}

const HumanIQDashboard = ({ userProfile, onLogout }) => {
    const [currentMode, setCurrentMode] = useState('Instruction');
    const [streak, setStreak] = useState(14);
    const [isGuideActive, setIsGuideActive] = useState(false);
    const [guideName, setGuideName] = useState(userProfile?.guideName || "Guide");
    const [isSpeaking, setIsSpeaking] = useState(false); // New State for Avatar

    const [chatInput, setChatInput] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [isAiLoading, setIsAiLoading] = useState(false);

    const [showSettings, setShowSettings] = useState(false);
    const [showPricing, setShowPricing] = useState(false);

    const { getToken } = useAuth();

    const [flightIntel, setFlightIntel] = useState({
        absent: "3 students absent yesterday.",
        logistics: "Protractors needed."
    });

    const [impactTasks, setImpactTasks] = useState([
        { id: 1, label: 'Greet Students at Door', done: true },
        { id: 2, label: 'Positive Contact Home', done: false },
        { id: 3, label: 'Submit Attendance', done: false },
        { id: 4, label: 'Check Exit Tickets', done: false },
        { id: 5, label: 'Clear Email Inbox', done: false },
    ]);

    // Slide State
    const [slideIndex, setSlideIndex] = useState(0);
    const slides = [
        { title: "WRITING WORKSHOP", bullets: ["Chromebooks Open", "Canvas Module 4", "Review Feedback"], timer: "14:20" },
        { title: "BRAINSTORMING", bullets: ["Think-Pair-Share", "Draft Ideas", "Silence for 5 min"], timer: "05:00" },
        { title: "EXIT TICKET", bullets: ["Submit on Canvas", "Pack Up Quietly", "Wait for Bell"], timer: "02:00" }
    ];

    const nextSlide = () => {
        setSlideIndex((prev) => (prev + 1) % slides.length);
        playChime();
        speakText(slides[(slideIndex + 1) % slides.length].title);
    };

    const prevSlide = () => {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
    };

    // Modified speakText to trigger avatar animation
    const speakText = (text) => {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();

        setIsSpeaking(true); // Start animation

        setTimeout(() => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            const voices = window.speechSynthesis.getVoices();
            const selectedVoice = voices.find(v => v.lang.includes('en')) || voices[0];
            if (selectedVoice) utterance.voice = selectedVoice;

            utterance.onend = () => setIsSpeaking(false); // Stop animation

            window.speechSynthesis.speak(utterance);
        }, 800);
    };

    const handleChatSubmit = async () => {
        if (!chatInput.trim()) return;
        setIsAiLoading(true);

        // 1. Redact Input
        // For this demo, we assume the user might have typed a name.
        // In a real app, we'd have a roster upload that pre-populates the map.
        // Here, we'll just scan for known names or let the user manually add them in settings.
        // But to show it working, let's assume any capitalized word *could* be a name if we had a roster.
        // For now, we rely on what's already in the map.

        const redactedQuery = redactionService.redact(chatInput);
        const userQueryDisplay = chatInput; // We show the user what they typed (Real Names)

        setChatInput('');

        // 2. Send to Backend
        try {
            const token = await getToken();
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

            // Use the generic chat endpoint for now, or specific ones based on mode
            // We'll use the existing /api/chat endpoint which expects { message, mode }
            const response = await fetch(`${API_URL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: redactedQuery,
                    mode: currentMode,
                    sessionId: 'dashboard-session', // Simple session ID for now
                    instructions: gemInstructions // Pass the constructed instructions
                })
            });

            const data = await response.json();
            const aiText = data.response || data.text || "I'm thinking...";

            // 3. Restore Output
            const restoredResponse = redactionService.restore(aiText);

            const aiMsg = { role: 'model', text: restoredResponse };
            setChatHistory(prev => [...prev, { role: 'user', text: userQueryDisplay }, aiMsg]);

            if (isGuideActive) {
                playChime();
                speakText(restoredResponse);
            }

        } catch (error) {
            console.error("AI Error", error);
            setChatHistory(prev => [...prev, { role: 'user', text: userQueryDisplay }, { role: 'model', text: "I'm having trouble reaching the server. Please try again." }]);
        } finally {
            setIsAiLoading(false);
        }
    };

    const toggleTask = (id) => {
        setImpactTasks(impactTasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
    };

    return (
        <div className="h-screen w-full flex bg-slate-50 font-sans overflow-hidden">
            {/* --- LEFT SIDEBAR --- */}
            <div className="w-64 bg-white border-r border-slate-200 flex flex-col z-20">
                {/* Brand Header */}
                <div className="p-6 border-b border-slate-100/50">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#FFC107] rounded-lg flex items-center justify-center text-white shadow-md">
                            {/* Placeholder Logo */}
                            <div className="w-full h-full bg-[#FFC107] rounded-lg opacity-90 mix-blend-multiply flex items-center justify-center font-bold text-xs">HQ</div>
                        </div>
                        <div>
                            <div className="font-bold text-slate-800 leading-tight">HumanIQ</div>
                            <div className="text-[10px] font-bold text-[#FFC107] tracking-widest uppercase">Class</div>
                        </div>
                    </div>
                </div>

                {/* User Profile Stub */}
                <div className="px-6 py-4">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 overflow-hidden border border-white shadow-sm">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" className="w-full h-full" />
                        </div>
                        <div>
                            <div className="text-sm font-bold text-slate-700">{userProfile?.name || "Teacher"}</div>
                            <div className="text-[10px] text-slate-400">{userProfile?.subject || userProfile?.role || "Educator"}</div>
                        </div>
                    </div>
                    <MiniPulseWidget streak={streak} />
                </div>

                {/* Navigation */}
                <div className="flex-1 px-4 py-2 space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Workspace</div>
                    {Object.keys(MODES).map(key => {
                        const m = MODES[key];
                        const isActive = currentMode === key;
                        const ModeIcon = m.icon;
                        return (
                            <button
                                key={key}
                                onClick={() => { setCurrentMode(key); setIsGuideActive(false); }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                                ${isActive
                                        ? 'bg-slate-900 text-white shadow-md'
                                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}
                            `}
                            >
                                <ModeIcon size={16} />
                                {m.label}
                            </button>
                        )
                    })}
                </div>

                {/* Bottom Actions */}
                <div className="p-4 border-t border-slate-100 space-y-1 relative">
                    <button
                        onClick={() => setShowPricing(true)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-amber-400 to-orange-500 hover:shadow-lg hover:shadow-orange-200 transition-all mb-2"
                    >
                        <Crown size={16} /> Upgrade
                    </button>

                    <button
                        onClick={() => setShowSettings(!showSettings)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all"
                    >
                        <Settings size={16} /> Settings
                    </button>
                    {showSettings && <SettingsModal onClose={() => setShowSettings(false)} apiKey={apiKey} setApiKey={saveApiKey} />}

                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all"
                    >
                        <LogOut size={16} /> Log Out
                    </button>
                </div>
            </div>

            {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}

            {/* --- MAIN STAGE --- */}
            <div className="flex-1 flex flex-col relative bg-gradient-to-br from-yellow-50/50 via-white to-slate-50">
                <div className="absolute inset-0 opacity-[0.02] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>

                {/* Dynamic Content Area */}
                <div className="flex-1 p-8 flex flex-col relative z-10 overflow-hidden">

                    {/* GUIDE CINEMA MODE */}
                    {isGuideActive ? (
                        <div className="flex-1 bg-slate-900 relative overflow-hidden group rounded-[2rem] shadow-2xl border border-slate-800">

                            {/* THE DIGITAL TWIN LAYER */}
                            <div className="absolute inset-0 z-0 opacity-50">
                                <DigitalTwin
                                    mode="reactive"
                                    isSpeaking={isSpeaking}
                                    avatarUrl={`https://api.dicebear.com/7.x/avataaars/svg?seed=${guideName}`}
                                />
                            </div>

                            {/* The Paper (Slide Content) */}
                            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                                <div key={slideIndex} className="bg-white/95 backdrop-blur-sm w-[700px] h-[500px] shadow-2xl flex flex-col p-12 relative animate-in slide-in-from-right-10 fade-in rotate-1 pointer-events-auto">
                                    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                                        <h1 className="text-5xl font-black text-slate-800 tracking-tighter">{slides[slideIndex].title}</h1>
                                        <div className="w-20 h-1 bg-emerald-500 rounded-full"></div>
                                        <ul className="text-left space-y-3 text-xl font-medium text-slate-600">
                                            {slides[slideIndex].bullets.map((bullet, i) => (
                                                <li key={i} className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500" size={24} /> {bullet}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="absolute bottom-8 right-8 text-slate-300 font-mono text-lg">{slides[slideIndex].timer}</div>
                                </div>
                            </div>

                            {/* Cinema Controls */}
                            <div className="absolute top-6 left-6 z-30">
                                <button onClick={() => setIsGuideActive(false)} className="bg-white/80 hover:bg-white text-slate-700 px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md border border-slate-200 flex items-center gap-2 shadow-sm">
                                    <ChevronLeft size={14} /> Exit Guide
                                </button>
                            </div>
                            <div className="absolute bottom-8 left-0 right-0 flex justify-center z-30 gap-4">
                                <button onClick={prevSlide} className="px-4 py-3 bg-white text-slate-600 rounded-full font-bold shadow-lg hover:bg-slate-50"><ChevronLeft /></button>
                                <button onClick={nextSlide} className="px-6 py-3 bg-emerald-600 text-white rounded-full font-bold shadow-lg hover:bg-emerald-700 flex items-center gap-2">
                                    Next Slide <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        // STANDARD DASHBOARD MODES
                        <div className="flex-1 flex flex-col items-center justify-center">
                            {/* INSTRUCTION MODE */}
                            {currentMode === 'Instruction' && (
                                <div className="w-full max-w-2xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                    <div className="space-y-2">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-wide">
                                            <Clock size={10} /> Now: Period 2
                                        </div>
                                        <h1 className="text-4xl font-light text-slate-800">
                                            Ready to start <span className="font-bold text-emerald-700">Intro to Proofs</span>?
                                        </h1>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 text-left max-w-lg mx-auto">
                                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-200 transition-colors group">
                                            <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
                                                <AlertCircle size={12} /> Attendance
                                            </div>
                                            <div className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 cursor-pointer">{flightIntel.absent}</div>
                                        </div>
                                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-200 transition-colors group">
                                            <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
                                                <Layers size={12} /> Logistics
                                            </div>
                                            <div className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 cursor-pointer">{flightIntel.logistics}</div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => setIsGuideActive(true)}
                                        className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 shadow-xl shadow-emerald-200 hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3 mx-auto"
                                    >
                                        <Compass size={24} strokeWidth={1.5} /> Launch {guideName}
                                    </button>
                                </div>
                            )}

                            {/* OTHER MODES (Placeholders) */}
                            {currentMode === 'Strategy' && <div className="text-slate-400 font-light text-xl">Strategy Dashboard Coming Soon</div>}
                            {currentMode === 'Admin' && <div className="text-slate-400 font-light text-xl">Admin Inbox Coming Soon</div>}
                            {currentMode === 'Personal' && <div className="text-slate-400 font-light text-xl">Personal Wellness Space Coming Soon</div>}

                        </div>
                    )}
                </div>

                {/* --- BOTTOM COMMAND BAR --- */}
                <div className="h-24 bg-white border-t border-slate-200 px-8 flex items-center gap-6 relative z-20 shadow-sm">
                    {/* Goals Sidecar */}
                    <div className="w-64 hidden md:block self-end pb-4">
                        {!isGuideActive && <GoalsWidget tasks={impactTasks} onToggle={toggleTask} />}
                    </div>

                    {/* Main Chat Input */}
                    <div className="flex-1 max-w-3xl relative">
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2 flex items-center gap-3 focus-within:ring-2 focus-within:ring-yellow-500/20 focus-within:border-[#FFC107] transition-all shadow-inner">
                            <button className="p-2 text-slate-400 hover:bg-white hover:text-[#FFC107] rounded-xl transition-colors">
                                <Paperclip size={20} />
                            </button>
                            <input
                                type="text"
                                placeholder={`Ask ${guideName} to draft a lesson...`}
                                className="flex-1 bg-transparent outline-none text-slate-700 placeholder-slate-400 text-base h-10"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleChatSubmit()}
                            />
                            <button
                                onClick={handleChatSubmit}
                                disabled={isAiLoading}
                                className="p-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-[#FFC107] hover:text-white hover:border-[#FFC107] transition-all shadow-sm"
                            >
                                {isAiLoading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                            </button>
                        </div>

                        {/* Chat History Overlay (When Active) */}
                        {chatHistory.length > 0 && (
                            <div className="absolute bottom-full left-0 right-0 mb-4 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-2xl p-4 max-h-80 overflow-y-auto no-scrollbar flex flex-col gap-3 animate-in slide-in-from-bottom-2">
                                <div className="flex justify-between items-center border-b border-slate-100 pb-2 mb-2 sticky top-0 bg-white/80 backdrop-blur-sm">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Session History</span>
                                    <button onClick={() => setChatHistory([])} className="text-slate-400 hover:text-red-500"><X size={14} /></button>
                                </div>
                                {chatHistory.map((msg, idx) => (
                                    <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${msg.role === 'user' ? 'bg-slate-200' : 'bg-yellow-100 text-[#FFC107]'}`}>
                                            {msg.role === 'user' ? 'U' : 'AI'}
                                        </div>
                                        <div className={`p-3 rounded-xl text-sm leading-relaxed max-w-[85%] ${msg.role === 'user' ? 'bg-slate-100 text-slate-700' : 'bg-white border border-yellow-100 text-slate-700 shadow-sm'}`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* "Hey Allie" Quick Trigger */}
                    <div className="w-40 hidden md:block">
                        <button
                            onClick={() => setIsGuideActive(true)}
                            className="w-full h-12 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 shadow-lg flex items-center justify-center gap-2"
                        >
                            <MonitorPlay size={16} /> Hey {guideName}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default HumanIQDashboard;
