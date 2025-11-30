import React, { useState } from 'react';
import { Check, X, Loader2 } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { AppContent } from '../../config/AppContent';

const PricingModal = ({ onClose }) => {
    const { getToken } = useAuth();
    const [loadingTier, setLoadingTier] = useState(null);

    const handleSubscribe = async (priceId, tierId) => {
        setLoadingTier(tierId);
        try {
            const token = await getToken();
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

            const response = await fetch(`${API_URL}/api/payments/create-checkout-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ priceId })
            });

            const data = await response.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                console.error("No checkout URL returned");
                alert("Failed to start checkout. Please try again.");
            }
        } catch (error) {
            console.error("Checkout error:", error);
            alert("An error occurred. Please try again.");
        } finally {
            setLoadingTier(null);
        }
    };

    const { tiers, title, subtitle } = AppContent.pricing;

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="p-8 text-center border-b border-slate-100 relative">
                    <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600">
                        <X size={24} />
                    </button>
                    <h2 className="text-3xl font-bold text-slate-900 mb-2">{title}</h2>
                    <p className="text-slate-500">{subtitle}</p>
                </div>

                {/* Tiers */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {tiers.map((tier) => {
                            const Icon = tier.icon;
                            const isPopular = tier.popular;

                            return (
                                <div
                                    key={tier.id}
                                    className={`relative p-6 rounded-2xl border-2 flex flex-col transition-all duration-300
                                        ${isPopular ? 'border-emerald-500 bg-emerald-50/30 shadow-xl scale-105 z-10' : 'border-slate-100 bg-white hover:border-slate-200'}
                                    `}
                                >
                                    {isPopular && (
                                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                                            Most Popular
                                        </div>
                                    )}

                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4
                                        ${tier.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' :
                                            tier.color === 'amber' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'}
                                    `}>
                                        <Icon size={24} />
                                    </div>

                                    <h3 className="text-xl font-bold text-slate-900">{tier.name}</h3>
                                    <p className="text-sm text-slate-500 mb-6 min-h-[40px]">{tier.description}</p>

                                    <div className="flex items-baseline gap-1 mb-6">
                                        <span className="text-4xl font-black text-slate-900">{tier.price}</span>
                                        {tier.period && <span className="text-slate-500 font-medium">{tier.period}</span>}
                                    </div>

                                    <div className="space-y-3 mb-8 flex-1">
                                        {tier.features.map((feature, i) => (
                                            <div key={i} className="flex items-start gap-3 text-sm text-slate-600">
                                                <Check size={16} className={`shrink-0 mt-0.5 ${tier.color === 'emerald' ? 'text-emerald-500' : 'text-slate-400'}`} />
                                                <span>{feature}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => !tier.disabled && handleSubscribe(tier.priceId, tier.id)}
                                        disabled={tier.disabled || loadingTier === tier.id}
                                        className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2
                                            ${tier.disabled ? 'bg-slate-100 text-slate-400 cursor-default' :
                                                tier.color === 'emerald' ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-200' :
                                                    tier.color === 'amber' ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-200' :
                                                        'bg-slate-900 hover:bg-slate-800 text-white'}
                                        `}
                                    >
                                        {loadingTier === tier.id ? <Loader2 className="animate-spin" size={18} /> : tier.cta}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="p-6 bg-slate-50 text-center text-xs text-slate-400 border-t border-slate-100">
                    Secure payment via Stripe. Cancel anytime. 14-day money-back guarantee.
                </div>
            </div>
        </div>
    );
};

export default PricingModal;
