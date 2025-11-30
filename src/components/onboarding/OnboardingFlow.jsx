import React, { useState } from 'react';
import { BookOpen, GraduationCap, Heart, Zap, ArrowRight, Check, School, Users } from 'lucide-react';
import { AppContent } from '../../config/AppContent';

const OnboardingFlow = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const [profile, setProfile] = useState({
        grade: '',
        subject: '',
        standards: '',
        context: '',
        dynamics: '',
        style: ''
    });

    const { grades, subjects, standards, schoolContext, classDynamics, styles } = AppContent.onboarding;

    const handleNext = () => {
        if (step === 3) {
            // Save to local storage for now (simulating DB)
            localStorage.setItem('humaniq_user_profile', JSON.stringify(profile));
            onComplete(profile);
        } else {
            setStep(prev => prev + 1);
        }
    };

    const updateProfile = (key, value) => {
        setProfile(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-50 flex items-center justify-center p-6 font-sans">
            <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col min-h-[650px] animate-in fade-in zoom-in-95 duration-300">

                {/* Progress Bar */}
                <div className="w-full h-2 bg-slate-100">
                    <div
                        className="h-full bg-[#FFC107] transition-all duration-500 ease-out"
                        style={{ width: `${((step + 1) / 4) * 100}%` }}
                    ></div>
                </div>

                <div className="flex-1 p-12 flex flex-col">

                    {/* STEP 0: Grade, Subject, Standards */}
                    {step === 0 && (
                        <div className="flex-1 flex flex-col animate-in slide-in-from-right-8 fade-in duration-300">
                            <div className="mb-6">
                                <h2 className="text-3xl font-black text-slate-900 mb-2">Let's calibrate your AI.</h2>
                                <p className="text-slate-500 text-lg">To give you the right advice, we need to know who you teach.</p>
                            </div>

                            <div className="space-y-5 overflow-y-auto max-h-[450px] pr-2">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Grade Level</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {grades.map(g => (
                                            <button
                                                key={g}
                                                onClick={() => updateProfile('grade', g)}
                                                className={`p-3 rounded-xl border-2 text-sm font-bold transition-all
                                                    ${profile.grade === g ? 'border-[#FFC107] bg-yellow-50 text-slate-900' : 'border-slate-100 text-slate-500 hover:border-slate-200'}
                                                `}
                                            >
                                                {g}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Subject Area</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {subjects.map(s => (
                                            <button
                                                key={s}
                                                onClick={() => updateProfile('subject', s)}
                                                className={`p-3 rounded-xl border-2 text-sm font-bold transition-all
                                                    ${profile.subject === s ? 'border-[#FFC107] bg-yellow-50 text-slate-900' : 'border-slate-100 text-slate-500 hover:border-slate-200'}
                                                `}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Region / Standards</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {standards.map(s => (
                                            <button
                                                key={s}
                                                onClick={() => updateProfile('standards', s)}
                                                className={`p-3 rounded-xl border-2 text-sm font-bold transition-all
                                                    ${profile.standards === s ? 'border-[#FFC107] bg-yellow-50 text-slate-900' : 'border-slate-100 text-slate-500 hover:border-slate-200'}
                                                `}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 1: Context & Dynamics */}
                    {step === 1 && (
                        <div className="flex-1 flex flex-col animate-in slide-in-from-right-8 fade-in duration-300">
                            <div className="mb-6">
                                <h2 className="text-3xl font-black text-slate-900 mb-2">Tell us about your school.</h2>
                                <p className="text-slate-500 text-lg">We adjust our strategies based on your environment.</p>
                            </div>

                            <div className="space-y-6 overflow-y-auto max-h-[450px] pr-2">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">School Context (SES / Type)</label>
                                    <div className="grid grid-cols-1 gap-3">
                                        {schoolContext.map(c => (
                                            <button
                                                key={c.id}
                                                onClick={() => updateProfile('context', c.id)}
                                                className={`p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-all
                                                    ${profile.context === c.id ? 'border-[#FFC107] bg-yellow-50' : 'border-slate-100 hover:border-slate-200'}
                                                `}
                                            >
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${profile.context === c.id ? 'bg-[#FFC107] text-white' : 'bg-slate-100 text-slate-400'}`}>
                                                    <School size={20} />
                                                </div>
                                                <div>
                                                    <div className={`font-bold ${profile.context === c.id ? 'text-slate-900' : 'text-slate-700'}`}>{c.label}</div>
                                                    <div className="text-xs text-slate-500">{c.desc}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Primary Class Dynamic</label>
                                    <div className="grid grid-cols-1 gap-3">
                                        {classDynamics.map(d => (
                                            <button
                                                key={d.id}
                                                onClick={() => updateProfile('dynamics', d.id)}
                                                className={`p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-all
                                                    ${profile.dynamics === d.id ? 'border-[#FFC107] bg-yellow-50' : 'border-slate-100 hover:border-slate-200'}
                                                `}
                                            >
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${profile.dynamics === d.id ? 'bg-[#FFC107] text-white' : 'bg-slate-100 text-slate-400'}`}>
                                                    <Users size={20} />
                                                </div>
                                                <div>
                                                    <div className={`font-bold ${profile.dynamics === d.id ? 'text-slate-900' : 'text-slate-700'}`}>{d.label}</div>
                                                    <div className="text-xs text-slate-500">{d.desc}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Teaching Style */}
                    {step === 2 && (
                        <div className="flex-1 flex flex-col animate-in slide-in-from-right-8 fade-in duration-300">
                            <div className="mb-8">
                                <h2 className="text-3xl font-black text-slate-900 mb-2">What's your vibe?</h2>
                                <p className="text-slate-500 text-lg">This tunes the "Voice" of your AI assistant.</p>
                            </div>

                            <div className="space-y-4">
                                {styles.map((s) => {
                                    const Icon = s.icon; // Assuming icons are passed or mapped in AppContent, but here they are in AppContent.js as objects? 
                                    // Wait, AppContent.js cannot import Lucide icons if it's just a config file unless it's a .jsx or imports them.
                                    // Let's assume AppContent.js imports them.
                                    // Actually, in previous step I imported them in AppContent.js.
                                    const isSelected = profile.style === s.id;
                                    return (
                                        <button
                                            key={s.id}
                                            onClick={() => updateProfile('style', s.id)}
                                            className={`w-full p-4 rounded-2xl border-2 text-left flex items-center gap-4 transition-all group
                                                ${isSelected ? `border-${s.color}-500 bg-${s.color}-50` : 'border-slate-100 hover:border-slate-200'}
                                            `}
                                        >
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0
                                                ${isSelected ? `bg-${s.color}-500 text-white` : `bg-slate-100 text-slate-400 group-hover:bg-slate-200`}
                                            `}>
                                                <Icon size={24} />
                                            </div>
                                            <div>
                                                <div className={`font-bold text-lg ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>{s.label}</div>
                                                <div className="text-sm text-slate-400">{s.desc}</div>
                                            </div>
                                            {isSelected && <div className={`ml-auto text-${s.color}-500`}><Check size={24} /></div>}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Confirmation */}
                    {step === 3 && (
                        <div className="flex-1 flex flex-col items-center justify-center text-center animate-in slide-in-from-right-8 fade-in duration-300">
                            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6 animate-bounce">
                                <GraduationCap size={48} />
                            </div>
                            <h2 className="text-4xl font-black text-slate-900 mb-4">You're all set!</h2>
                            <p className="text-xl text-slate-500 max-w-md mx-auto mb-8">
                                We've customized your dashboard for a <span className="font-bold text-slate-800">{profile.grade} {profile.subject}</span> classroom.
                            </p>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 max-w-sm w-full text-left space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Context</span>
                                    <span className="font-bold text-slate-800">{schoolContext.find(c => c.id === profile.context)?.label}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Dynamics</span>
                                    <span className="font-bold text-slate-800">{classDynamics.find(d => d.id === profile.dynamics)?.label}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Persona</span>
                                    <span className="font-bold text-slate-800">{styles.find(s => s.id === profile.style)?.label}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer / Navigation */}
                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={handleNext}
                            disabled={
                                (step === 0 && (!profile.grade || !profile.subject || !profile.standards)) ||
                                (step === 1 && (!profile.context || !profile.dynamics)) ||
                                (step === 2 && !profile.style)
                            }
                            className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {step === 3 ? "Enter Command Center" : "Next Step"} <ArrowRight size={20} />
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default OnboardingFlow;
