import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronLeft, Mic, Play, Pause, X, Maximize2, Minimize2 } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';

const ProjectorView = ({ onClose, topic = "Lesson" }) => {
    const [slides, setSlides] = useState([]);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const { getToken } = useAuth();

    // Audio Ref
    const utteranceRef = useRef(null);

    useEffect(() => {
        // Fetch mock lesson data
        const fetchLesson = async () => {
            try {
                const token = await getToken();
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
                const response = await fetch(`${API_URL}/api/teacher/generate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ topic })
                });
                const data = await response.json();
                setSlides(data.slides);
                setLoading(false);
                // Auto-play first slide audio after a short delay
                setTimeout(() => handlePlayAudio(data.slides[0].script), 1000);
            } catch (error) {
                console.error("Failed to fetch lesson", error);
                setLoading(false);
            }
        };

        fetchLesson();

        // Cleanup audio on unmount
        return () => {
            window.speechSynthesis.cancel();
        };
    }, [topic]);

    const handlePlayAudio = (text) => {
        if (!text) return;
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        // Try to find a good voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.name.includes('Google US English')) || voices.find(v => v.lang === 'en-US') || voices[0];
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    };

    const nextSlide = () => {
        if (currentSlideIndex < slides.length - 1) {
            const nextIndex = currentSlideIndex + 1;
            setCurrentSlideIndex(nextIndex);
            handlePlayAudio(slides[nextIndex].script);
        }
    };

    const prevSlide = () => {
        if (currentSlideIndex > 0) {
            const prevIndex = currentSlideIndex - 1;
            setCurrentSlideIndex(prevIndex);
            handlePlayAudio(slides[prevIndex].script);
        }
    };

    if (loading) {
        return (
            <div className="fixed inset-0 z-50 bg-black flex items-center justify-center text-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-lg font-mono animate-pulse">Generating Lesson Plan...</p>
                </div>
            </div>
        );
    }

    const currentSlide = slides[currentSlideIndex];

    return (
        <div className="fixed inset-0 z-50 bg-slate-900 text-white flex flex-col overflow-hidden animate-in fade-in duration-500">

            {/* Top Bar */}
            <div className="flex items-center justify-between p-4 bg-black/40 backdrop-blur-md border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="bg-amber-500/20 p-2 rounded-lg text-amber-400">
                        <Mic size={20} className={isSpeaking ? "animate-pulse" : ""} />
                    </div>
                    <div>
                        <h2 className="font-bold text-lg leading-none">Teacher Mode</h2>
                        <p className="text-xs text-slate-400">Live Session • {topic}</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <X size={24} />
                </button>
            </div>

            {/* Main Projector Area */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-b from-slate-800 to-slate-900 relative">

                {/* Slide Container with "Paper Switch" Animation */}
                <div
                    key={currentSlide.id} // Key change triggers re-render animation
                    className="w-full max-w-4xl aspect-video bg-white text-slate-900 rounded-xl shadow-2xl overflow-hidden relative animate-in slide-in-from-right-8 fade-in duration-700"
                >
                    {/* Slide Content */}
                    <div className="absolute inset-0 p-12 flex flex-col justify-center items-center text-center">

                        {currentSlide.type === 'title' && (
                            <div className="space-y-6">
                                <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight">{currentSlide.content.title}</h1>
                                <p className="text-2xl text-slate-500 font-serif italic">{currentSlide.content.subtitle}</p>
                            </div>
                        )}

                        {currentSlide.type === 'bullet_points' && (
                            <div className="w-full text-left max-w-2xl">
                                <h2 className="text-4xl font-bold text-amber-600 mb-8 border-b-4 border-amber-200 pb-4">{currentSlide.content.title}</h2>
                                <ul className="space-y-6">
                                    {currentSlide.content.points.map((point, i) => (
                                        <li key={i} className="text-2xl font-medium text-slate-700 flex items-start gap-4 animate-in slide-in-from-bottom-4 fade-in duration-500" style={{ animationDelay: `${i * 200}ms` }}>
                                            <span className="text-amber-500 mt-1">•</span>
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {currentSlide.type === 'image' && (
                            <div className="w-full h-full flex flex-col items-center justify-center">
                                <h2 className="text-3xl font-bold text-slate-800 mb-6">{currentSlide.content.title}</h2>
                                <img src={currentSlide.content.imageUrl} alt="Slide Visual" className="max-h-[60%] rounded-lg shadow-lg object-contain" />
                                <p className="mt-4 text-slate-500 italic">{currentSlide.content.caption}</p>
                            </div>
                        )}

                    </div>

                    {/* Slide Footer / Progress */}
                    <div className="absolute bottom-0 left-0 right-0 h-2 bg-slate-100">
                        <div
                            className="h-full bg-amber-500 transition-all duration-500"
                            style={{ width: `${((currentSlideIndex + 1) / slides.length) * 100}%` }}
                        />
                    </div>
                </div>

            </div>

            {/* Controls Bar */}
            <div className="h-24 bg-black/60 backdrop-blur-xl border-t border-white/10 flex items-center justify-center gap-8">
                <button
                    onClick={prevSlide}
                    disabled={currentSlideIndex === 0}
                    className="p-4 rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
                >
                    <ChevronLeft size={24} />
                </button>

                <div className="flex flex-col items-center gap-1">
                    <button
                        onClick={() => handlePlayAudio(currentSlide.script)}
                        className="w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 transition-all transform hover:scale-105"
                    >
                        {isSpeaking ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                    </button>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-amber-500/80">
                        {isSpeaking ? 'Speaking' : 'Replay'}
                    </span>
                </div>

                <button
                    onClick={nextSlide}
                    disabled={currentSlideIndex === slides.length - 1}
                    className="p-4 rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
                >
                    <ChevronRight size={24} />
                </button>
            </div>

        </div>
    );
};

export default ProjectorView;
