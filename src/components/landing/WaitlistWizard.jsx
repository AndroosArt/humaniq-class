import React, { useState } from 'react';
import { X, Check, ArrowRight, Sparkles, Link as LinkIcon } from 'lucide-react';

// Clipboard Fallback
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
    const [step, setStep] = useState(0); // 0: Name, 1: Email, 2: Benefit, 3: Success
    const [formData, setFormData] = useState({ name: '', email: '', benefit: '' });
    const [copied, setCopied] = useState(false);

    const benefits = [
        "Reclaiming my weekends",
        "Automating lesson plans",
        "Reducing grading time",
        "Classroom management support",
        "Admin/Email assistance"
    ];

    const handleNext = () => {
        if (step === 0 && !formData.name) return;
        if (step === 1 && !formData.email) return;
        if (step === 2 && !formData.benefit) return;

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
                {/* Progress Bar */}
                <div className="w-full h-1 bg-slate-100 rounded-full mb-12 overflow-hidden">
                    <div
                        className="h-full bg-amber-500 transition-all duration-500 ease-out"
                        style={{ width: `${((step + 1) / 4) * 100}%` }}
                    />
                </div>

                {/* Step 0: Name */}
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

                {/* Step 1: Email */}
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

                {/* Step 2: Benefit */}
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

                {/* Step 3: Success */}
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

export default WaitlistWizard;
