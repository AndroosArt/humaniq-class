import React, { useState, useRef, useEffect } from 'react';
import { SignInButton } from '@clerk/clerk-react';
import { MessageSquare, BookOpen, PenTool, Heart, ArrowRight, Star, CheckCircle, Send, Sparkles } from 'lucide-react';

const LandingPage = ({ onStart }) => {
    const [salesInput, setSalesInput] = useState('');
    const [salesMessages, setSalesMessages] = useState([
        { id: 1, text: "Hi, I'm Myra. I know teaching can be overwhelming. What's the one thing stressing you out the most right now?", sender: 'ai' }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const salesEndRef = useRef(null);

    const scrollToBottom = () => {
        salesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [salesMessages]);

    const handleSalesChat = async () => {
        if (!salesInput.trim()) return;

        const userMsg = { id: Date.now(), text: salesInput, sender: 'user' };
        setSalesMessages(prev => [...prev, userMsg]);
        setSalesInput('');
        setIsTyping(true);

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
            const response = await fetch(`${API_URL}/api/sales/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMsg.text,
                    history: salesMessages.map(m => ({
                        role: m.sender === 'user' ? 'user' : 'model',
                        parts: [{ text: m.text }]
                    }))
                })
            });

            const data = await response.json();

            setSalesMessages(prev => [
                ...prev,
                { id: Date.now() + 1, text: data.response, sender: 'ai' }
            ]);
        } catch (error) {
            console.error("Sales Chat Error:", error);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white selection:bg-amber-500/30">

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-white/10 bg-black/50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img
                            src="https://drive.google.com/uc?export=view&id=1C1SVttHU66C3C8Jv4AzI-Vw6s0nuwbO8"
                            alt="HumanIQ Logo"
                            className="w-8 h-8 object-contain"
                        />
                        <div className="text-2xl font-bold tracking-tight">
                            HumanIQ<span className="text-amber-400">Class</span>
                        </div>
                    </div>
                    <SignInButton mode="modal">
                        <button className="px-6 py-2.5 rounded-full bg-white text-black font-medium hover:bg-gray-200 transition-colors">
                            Log In
                        </button>
                    </SignInButton>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-40 pb-20 px-6 overflow-hidden">
                {/* Background Glows */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-amber-500/20 rounded-full blur-[120px] -z-10" />

                <div className="max-w-4xl mx-auto text-center space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-amber-400 mb-4">
                        <Star className="w-4 h-4 fill-amber-400" />
                        <span>Trusted by 10,000+ Educators</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
                        Teach with Clarity. <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600">
                            Calm the Chaos.
                        </span>
                    </h1>

                    <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        The AI assistant that understands the art of teaching. Reclaim your weekends, inspire your students, and fall in love with teaching again.
                    </p>

                    <div className="pt-8 w-full max-w-2xl mx-auto">
                        {/* Sales Chat Interface */}
                        <div className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[400px]">

                            {/* Chat History */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                                {salesMessages.map((msg) => (
                                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`
                      max-w-[85%] px-4 py-3 rounded-2xl text-sm md:text-base
                      ${msg.sender === 'user'
                                                ? 'bg-amber-500 text-black font-medium rounded-br-none'
                                                : 'bg-white/10 text-white rounded-bl-none'}
                    `}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}
                                {isTyping && (
                                    <div className="flex justify-start">
                                        <div className="bg-white/10 px-4 py-3 rounded-2xl rounded-bl-none flex gap-1">
                                            <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" />
                                            <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce delay-75" />
                                            <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce delay-150" />
                                        </div>
                                    </div>
                                )}
                                <div ref={salesEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-4 border-t border-white/10 bg-black/40">
                                <div className="relative flex items-center">
                                    <input
                                        type="text"
                                        value={salesInput}
                                        onChange={(e) => setSalesInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSalesChat()}
                                        placeholder="Tell me what's on your mind..."
                                        className="w-full bg-white/5 border border-white/10 rounded-full pl-6 pr-12 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-colors"
                                    />
                                    <button
                                        onClick={handleSalesChat}
                                        className="absolute right-2 p-2 bg-amber-500 rounded-full text-black hover:bg-amber-400 transition-colors"
                                    >
                                        <Send className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="mt-3 flex justify-center">
                                    <button
                                        onClick={onStart}
                                        className="text-xs text-gray-500 hover:text-amber-400 transition-colors flex items-center gap-1"
                                    >
                                        Skip to App <ArrowRight className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 px-6 bg-white/5">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Your Second Brain for Teaching</h2>
                        <p className="text-xl text-gray-400">Four powerful modes designed for the modern educator.</p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <FeatureCard
                            icon={<CheckCircle className="w-6 h-6 text-emerald-400" />}
                            title="Grading"
                            desc="Turn hours of grading into minutes of feedback. Upload rubrics and get instant, personalized comments."
                            color="emerald"
                        />
                        <FeatureCard
                            icon={<BookOpen className="w-6 h-6 text-cyan-400" />}
                            title="Planning"
                            desc="Lesson plans that inspire, created in seconds. Aligned to your state standards and student needs."
                            color="cyan"
                        />
                        <FeatureCard
                            icon={<PenTool className="w-6 h-6 text-orange-400" />}
                            title="Writing"
                            desc="Emails, newsletters, and reports—written for you, sounding like you. Professional communication, instantly."
                            color="orange"
                        />
                        <FeatureCard
                            icon={<Heart className="w-6 h-6 text-pink-400" />}
                            title="Personal"
                            desc="A safe space to vent, reflect, and find balance. Because your well-being matters just as much."
                            color="pink"
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 border-t border-white/10 text-center text-gray-500">
                <p>© 2024 HumanIQ Class. Empowering Educators Everywhere.</p>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc, color }) => (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group">
        <div className={`w-12 h-12 rounded-xl bg-${color}-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3">{title}</h3>
        <p className="text-gray-400 leading-relaxed">{desc}</p>
    </div>
);

export default LandingPage;
