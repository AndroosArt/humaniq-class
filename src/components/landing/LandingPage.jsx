import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Compass, Brain, Zap, Heart, Lock, TrendingUp, ChevronRight, Quote } from 'lucide-react';
import WaitlistWizard from './WaitlistWizard';
import WorkloadChart from '../widgets/WorkloadChart';
import { AppContent } from '../../config/AppContent';

const LandingPage = ({ onGetStarted, onLogin }) => {
    const [showWaitlist, setShowWaitlist] = useState(false);
    const { brand, landing } = AppContent;

    // Icon Mapping
    const Icons = { Compass, Brain, Zap, Heart, Lock, TrendingUp };

    if (showWaitlist) {
        return <WaitlistWizard onClose={() => setShowWaitlist(false)} />;
    }

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-white via-yellow-50/30 to-white font-sans text-slate-800 overflow-x-hidden">

            {/* Nav */}
            <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-[#FFC107] rounded-xl flex items-center justify-center text-white shadow-md">
                        <div className="w-full h-full bg-[#FFC107] rounded-lg opacity-90 mix-blend-multiply flex items-center justify-center font-bold text-xs">{brand.logoText}</div>
                    </div>
                    <div className="flex items-baseline">
                        <span className="text-xl font-bold text-slate-900 tracking-tight">{brand.name}</span>
                        <span className="text-xl font-bold text-[#FFC107]">{brand.product}</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={onLogin} className="text-sm font-bold text-slate-500 hover:text-[#FFC107] transition-colors">
                        Log In
                    </button>
                    <button onClick={() => setShowWaitlist(true)} className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                        {landing.hero.cta}
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="w-full max-w-4xl mx-auto px-6 py-24 text-center relative">
                <div className="inline-block px-4 py-1.5 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wider mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    {landing.hero.badge}
                </div>
                <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-tight mb-8 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100 tracking-tighter">
                    {landing.hero.headline} <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFC107] to-yellow-600">{landing.hero.headlineHighlight}</span>
                </h1>
                <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                    {landing.hero.subheadline}
                </p>

                <div className="relative max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
                    <button
                        onClick={() => setShowWaitlist(true)}
                        className="w-full bg-white rounded-full shadow-2xl p-3 pl-8 flex items-center justify-between border border-slate-100 transform transition-all hover:scale-[1.02] hover:border-yellow-300 group"
                    >
                        <span className="text-lg font-medium text-slate-400 group-hover:text-slate-600">Click to join the waitlist...</span>
                        <div className="px-8 py-3 bg-[#FFC107] text-white rounded-full font-bold group-hover:bg-yellow-600 transition-colors flex items-center gap-2">
                            {landing.hero.cta} <ArrowRight size={18} />
                        </div>
                    </button>
                </div>
            </header>

            {/* Section 1: Concrete Metrics */}
            <section className="w-full py-24 bg-white border-y border-slate-100">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Teachers Are Waiting</h2>
                        <p className="text-slate-500">We didn't just build an app. We built a time machine.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                        {landing.metrics.map((metric, i) => (
                            <div key={i} className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                                <div className={`text-5xl font-black text-${metric.color}-500 mb-2`}>{metric.value}</div>
                                <div className="text-lg font-bold text-slate-800 mb-2">{metric.label}</div>
                                <p className="text-sm text-slate-500">{metric.desc}</p>
                            </div>
                        ))}
                    </div>
                    <div className="text-center mt-16">
                        <WorkloadChart />
                    </div>
                </div>
            </section>

            {/* Features (Teacher) */}
            <section className="w-full max-w-7xl mx-auto px-6 py-24">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-slate-900">Your New Teaching Superpowers</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {landing.features.map((feature, i) => {
                        const Icon = Icons[feature.icon];
                        return (
                            <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:border-yellow-200 transition-colors group cursor-pointer" onClick={() => setShowWaitlist(true)}>
                                <div className={`w-14 h-14 bg-${feature.color}-50 rounded-2xl flex items-center justify-center text-${feature.color}-600 mb-6 group-hover:scale-110 transition-transform`}>
                                    <Icon size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-3">{feature.title}</h3>
                                <p className="text-slate-500 leading-relaxed mb-6">
                                    {feature.desc}
                                </p>
                                <span className={`text-${feature.color}-600 font-bold text-sm flex items-center gap-1`}>Join Waitlist <ChevronRight size={16} /></span>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Social Proof */}
            <section className="w-full py-24 bg-slate-900 text-white text-center">
                <div className="max-w-4xl mx-auto px-6">
                    <Quote size={48} className="text-[#FFC107] mx-auto mb-8 opacity-50" />
                    <h2 className="text-3xl md:text-5xl font-bold leading-tight mb-8">
                        "{landing.testimonial.quote}"
                    </h2>
                    <div className="flex items-center justify-center gap-4">
                        <div className="w-12 h-12 bg-slate-700 rounded-full overflow-hidden">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" alt="Sarah" />
                        </div>
                        <div className="text-left">
                            <div className="font-bold text-[#FFC107]">{landing.testimonial.author}</div>
                            <div className="text-slate-400 text-sm">{landing.testimonial.role}</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Administrator Focus */}
            <section className="w-full py-24 bg-slate-50 border-y border-slate-100">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="mb-16">
                        <span className="text-[#FFC107] font-bold tracking-wider uppercase text-xs mb-2 block">For Administrators</span>
                        <h2 className="text-4xl font-bold text-slate-900 mb-6">Protect Your Most Valuable Asset: <br />Your Teachers.</h2>
                        <p className="text-xl text-slate-500 max-w-2xl leading-relaxed">
                            Teacher burnout is the #1 threat to student outcomes. HumanIQ isn't just a tool; it's a retention strategy.
                            Give your staff the gift of time.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 group hover:border-yellow-200 transition-colors">
                            <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center text-[#FFC107] mb-6">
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

            {/* Footer */}
            <footer className="w-full py-12 border-t border-slate-100 text-center text-slate-400 text-sm">
                <div className="flex items-center justify-center gap-2 mb-4 text-[#FFC107] font-bold uppercase tracking-wide text-xs">
                    <ShieldCheck size={16} /> FERPA Compliant • Zero-Trust Data Privacy
                </div>
                <p>© 2025 HumanIQ Consulting. All rights reserved.</p>
            </footer>

        </div>
    );
};

export default LandingPage;
