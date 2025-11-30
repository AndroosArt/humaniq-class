import React, { useState } from 'react';
import {
    X, ArrowRight, Check, Sparkles, ChevronRight, Quote, ShieldCheck,
    Compass, Brain, Zap, Heart, Lock, TrendingUp, Link as LinkIcon
} from 'lucide-react';

const copyToClipboard = (text) => {
    return new Promise((resolve, reject) => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text)
                .then(resolve)
                .catch(() => fallbackCopy(text, resolve, reject));
        } else {
            fallbackCopy(text, resolve, reject);
        }
    });
};

const fallbackCopy = (text, resolve, reject) => {
    try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) resolve();
        else reject();
    } catch (err) {
        reject(err);
    }
};

const WaitlistWizard = ({ onClose }) => {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({ name: '', email: '', benefit: '' });
    const [copied, setCopied] = useState(false);

    const benefits = [
        "Reclaiming my weekends",
        "Automating lesson plans",
        "Reducing grading time",
        "Classroom management support",
        "Admin/Email assistance"
    ];

    const handleNext = async () => {
        if (step === 0 && !formData.name) return;
        if (step === 1 && !formData.email) return;

        if (step === 2) {
            if (!formData.benefit) return;

            // Submit to API
            try {
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
                await fetch(`${API_URL}/api/waitlist`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
            } catch (error) {
                console.error("Waitlist submission failed", error);
                // Proceed anyway to show success screen (optimistic)
            }
        }

        setStep(prev => prev + 1);
    };

    const handleCopyLink = () => {
        const link = "https://humaniq.class/join?ref=" + btoa(formData.email).substring(0, 8);
        copyToClipboard(link).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
            <button onClick={onClose} className="absolute top-8 right-8 text-slate-400 hover:text-slate-600">
                <X size={32} strokeWidth={1.5} />
            </button>

            <div className="w-full max-w-xl">
                <div className="w-full h-1 bg-slate-100 rounded-full mb-12 overflow-hidden">
                    <div
                        className="h-full bg-amber-500 transition-all duration-500 ease-out"
                        style={{ width: `${((step + 1) / 4) * 100}%` }}
                    />
                </div>

                {step === 0 && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-8 fade-in duration-500">
                        <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">First things first.<br />What's your name?</h2>
                        <input
                            type="text"
                            placeholder="Type your name..."
                            className="w-full text-3xl md:text-4xl border-b-2 border-slate-200 py-4 focus:border-amber-500 focus:outline-none bg-transparent text-amber-600 placeholder-slate-300 transition-colors"
                            autoFocus
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            onKeyDown={e => e.key === 'Enter' && handleNext()}
                        />
                        <button onClick={handleNext} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all flex items-center gap-3">
                            OK <Check size={20} />
                        </button>
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-8 fade-in duration-500">
                        <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">Nice to meet you, {formData.name}.<br />Where should we send your invite?</h2>
                        <input
                            type="email"
                            placeholder="name@school.edu"
                            className="w-full text-3xl md:text-4xl border-b-2 border-slate-200 py-4 focus:border-amber-500 focus:outline-none bg-transparent text-amber-600 placeholder-slate-300 transition-colors"
                            autoFocus
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            onKeyDown={e => e.key === 'Enter' && handleNext()}
                        />
                        <button onClick={handleNext} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all flex items-center gap-3">
                            OK <Check size={20} />
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-8 fade-in duration-500">
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">Last one. What's the #1 thing you want help with?</h2>
                        <div className="grid grid-cols-1 gap-3">
                            {benefits.map((benefit, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        setFormData({ ...formData, benefit });
                                        setTimeout(handleNext, 200);
                                    }}
                                    className="text-left p-6 rounded-2xl border-2 border-slate-100 hover:border-amber-500 hover:bg-amber-50 transition-all text-xl font-medium text-slate-600 hover:text-amber-700 flex items-center justify-between group"
                                >
                                    <span className="flex items-center gap-4">
                                        <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center text-sm font-bold group-hover:bg-amber-200 group-hover:text-amber-700 transition-colors">{String.fromCharCode(65 + i)}</span>
                                        {benefit}
                                    </span>
                                    <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity text-amber-500" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="text-center animate-in zoom-in duration-500">
                        <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-8">
                            <Sparkles size={48} />
                        </div>
                        <h2 className="text-4xl font-bold text-slate-900 mb-4">You're on the list!</h2>
                        <p className="text-xl text-slate-500 mb-12">
                            You are currently <span className="font-bold text-slate-800">#14,392</span> in line.
                        </p>

                        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 max-w-md mx-auto">
                            <h3 className="font-bold text-slate-800 text-lg mb-2">Want to skip the line?</h3>
                            <p className="text-slate-500 text-sm mb-6">
                                Invite 3 teacher friends to unlock Beta Access immediately.
                            </p>

                            <div className="flex gap-2">
                                <input
                                    readOnly
                                    value={`https://humaniq.class/join?ref=${btoa(formData.email).substring(0, 8)}`}
                                    className="flex-1 bg-white border border-slate-200 rounded-xl px-4 text-slate-500 text-sm focus:outline-none"
                                />
                                <button
                                    onClick={handleCopyLink}
                                    className="px-4 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-colors flex items-center gap-2"
                                >
                                    {copied ? <Check size={18} /> : <LinkIcon size={18} />}
                                    {copied ? "Copied" : "Copy"}
                                </button>
                            </div>
                        </div>

                        <button onClick={onClose} className="mt-12 text-slate-400 hover:text-slate-600 text-sm font-medium">
                            Return to Home
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

function WaitlistLanding() {
    const [showWaitlist, setShowWaitlist] = useState(false);

    if (showWaitlist) {
        return <WaitlistWizard onClose={() => setShowWaitlist(false)} />;
    }

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-white via-yellow-50/30 to-white font-sans text-slate-800 overflow-x-hidden">

            <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="flex items-baseline">
                        <span className="text-xl font-bold text-slate-900 tracking-tight">HumanIQ</span>
                        <span className="text-xl font-bold text-amber-500">Class</span>
                    </div>
                </div>
                <button onClick={() => setShowWaitlist(true)} className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                    Join Waitlist
                </button>
            </nav>

            <header className="w-full max-w-4xl mx-auto px-6 py-24 text-center relative">
                <div className="inline-block px-4 py-1.5 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wider mb-8">
                    Opening Soon to K-12
                </div>
                <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-tight mb-8 tracking-tighter">
                    Teach with Clarity. <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-600">Calm the Chaos.</span>
                </h1>
                <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 leading-relaxed">
                    The first operating system designed to give teachers their weekends back.
                    Lesson transitions, emails, and classroom management—handled by your calm, capable partner.
                </p>

                <div className="relative max-w-xl mx-auto">
                    <button
                        onClick={() => setShowWaitlist(true)}
                        className="w-full bg-white rounded-full shadow-2xl p-3 pl-8 flex items-center justify-between border border-slate-100 transform transition-all hover:scale-[1.02] hover:border-yellow-300 group"
                    >
                        <span className="text-lg font-medium text-slate-400 group-hover:text-slate-600">Click to join the waitlist...</span>
                        <div className="px-8 py-3 bg-amber-500 text-white rounded-full font-bold group-hover:bg-yellow-600 transition-colors flex items-center gap-2">
                            Join Now <ArrowRight size={18} />
                        </div>
                    </button>
                </div>
            </header>

            <section className="w-full py-24 bg-white border-y border-slate-100">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Teachers Are Waiting</h2>
                        <p className="text-slate-500">We didn't just build an app. We built a time machine.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                        <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                            <div className="text-5xl font-black text-emerald-500 mb-2">50%</div>
                            <div className="text-lg font-bold text-slate-800 mb-2">Less Grading Time</div>
                            <p className="text-sm text-slate-500">Automated rubric analysis gives you your evenings back.</p>
                        </div>
                        <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                            <div className="text-5xl font-black text-violet-500 mb-2">10+</div>
                            <div className="text-lg font-bold text-slate-800 mb-2">Hours Saved Weekly</div>
                            <p className="text-sm text-slate-500">On lesson planning, emails, and admin busywork.</p>
                        </div>
                        <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                            <div className="text-5xl font-black text-blue-500 mb-2">Zero</div>
                            <div className="text-lg font-bold text-slate-800 mb-2">PII Stored on Cloud</div>
                            <p className="text-sm text-slate-500">Fully FERPA/COPPA compliant. Your students are safe.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="w-full max-w-7xl mx-auto px-6 py-24">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-slate-900">Your New Teaching Superpowers</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-emerald-200/30 transition-all group cursor-pointer relative overflow-hidden" onClick={() => setShowWaitlist(true)}>
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform relative">
                            <Compass size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-3">The Guide</h3>
                        <p className="text-slate-500 leading-relaxed mb-6">
                            A "No-Face" interface that runs your slides, timers, and transitions. It speaks so you don't have to repeat instructions.
                        </p>
                        <span className="text-emerald-600 font-bold text-sm flex items-center gap-1">Join Waitlist <ChevronRight size={16} /></span>
                    </div>

                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-violet-200/30 transition-all group cursor-pointer relative overflow-hidden" onClick={() => setShowWaitlist(true)}>
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="w-14 h-14 bg-violet-50 rounded-2xl flex items-center justify-center text-violet-600 mb-6 group-hover:scale-110 transition-transform relative">
                            <Brain size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-3">Strategy Studio</h3>
                        <p className="text-slate-500 leading-relaxed mb-6">
                            Turn raw data into actionable lesson plans. Upload scores, get a reteach plan instantly.
                        </p>
                        <span className="text-violet-600 font-bold text-sm flex items-center gap-1">Join Waitlist <ChevronRight size={16} /></span>
                    </div>

                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-blue-200/30 transition-all group cursor-pointer relative overflow-hidden" onClick={() => setShowWaitlist(true)}>
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform relative">
                            <Zap size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-3">Admin Actions</h3>
                        <p className="text-slate-500 leading-relaxed mb-6">
                            Clear your inbox in a 15-minute gamified sprint. We draft the replies; you just hit send.
                        </p>
                        <span className="text-blue-600 font-bold text-sm flex items-center gap-1">Join Waitlist <ChevronRight size={16} /></span>
                    </div>
                </div>
            </section>

            <section className="w-full py-24 bg-slate-900 text-white text-center">
                <div className="max-w-4xl mx-auto px-6">
                    <Quote size={48} className="text-amber-500 mx-auto mb-8 opacity-50" />
                    <h2 className="text-3xl md:text-5xl font-bold leading-tight mb-8">
                        "I haven't taken work home in three weeks. HumanIQ gave me my evenings and weekends back."
                    </h2>
                    <div className="flex items-center justify-center gap-4">
                        <div className="w-12 h-12 bg-slate-700 rounded-full overflow-hidden">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" alt="Sarah" />
                        </div>
                        <div className="text-left">
                            <div className="font-bold text-amber-500">Denisha M.</div>
                            <div className="text-slate-400 text-sm">8th Grade Science Teacher</div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="w-full py-24 bg-slate-50 border-y border-slate-100">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="mb-16">
                        <span className="text-amber-500 font-bold tracking-wider uppercase text-xs mb-2 block">For Administrators</span>
                        <h2 className="text-4xl font-bold text-slate-900 mb-6">Protect Your Most Valuable Asset: <br />Your Teachers.</h2>
                        <p className="text-xl text-slate-500 max-w-2xl leading-relaxed">
                            Teacher burnout is the #1 threat to student outcomes. HumanIQ isn't just a tool; it's a retention strategy.
                            Give your staff the gift of time.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 group hover:border-yellow-200 transition-colors">
                            <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center text-amber-500 mb-6">
                                <Heart size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">Retention & Wellness</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                Stop the churn. Reduce burnout by removing 10+ hours of administrative busywork per week.
                            </p>
                        </div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 group hover:border-yellow-200 transition-colors">
                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 mb-6">
                                <Lock size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">Compliance & Privacy</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                Secure by design. We operate on a Zero-Trust model that never stores student PII in the cloud.
                            </p>
                        </div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 group hover:border-yellow-200 transition-colors">
                            <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center text-violet-500 mb-6">
                                <TrendingUp size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">Actionable Insights</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                Get a real-time pulse on campus climate and academic progress without adding more surveys.
                            </p>
                        </div>
                    </div>

                    <div className="text-center mt-12">
                        <button onClick={() => setShowWaitlist(true)} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2 mx-auto">
                            Book a Campus Demo <ArrowRight size={20} />
                        </button>
                    </div>
                </div>
            </section>

            <footer className="w-full py-12 border-t border-slate-100 text-center text-slate-400 text-sm">
                <div className="flex items-center justify-center gap-2 mb-4 text-amber-500 font-bold uppercase tracking-wide text-xs">
                    <ShieldCheck size={16} /> FERPA Compliant • Zero-Trust Data Privacy
                </div>
                <p>© 2025 HumanIQ Consulting. All rights reserved.</p>
            </footer>

        </div>
    );
}

export default WaitlistLanding;
