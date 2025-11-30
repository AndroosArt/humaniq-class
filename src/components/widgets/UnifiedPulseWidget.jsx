import React, { useState } from 'react';
import { Trophy } from 'lucide-react';

const UnifiedPulseWidget = ({ streak, impactTasks }) => {
    const [showPulseDetails, setShowPulseDetails] = useState(false);

    const completedTasks = impactTasks.filter(t => t.done).length;
    const totalTasks = impactTasks.length;
    const totalProgress = totalTasks > 0 ? completedTasks / totalTasks : 0;

    const outerProgress = Math.min(totalProgress * 2, 1) * 100;
    const middleProgress = Math.max((totalProgress - 0.5) * 2, 0) * 100;

    let centerColor = 'bg-slate-300';
    if (totalProgress === 1) centerColor = 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]';
    else if (streak < 5 && completedTasks < 2) centerColor = 'bg-orange-400 animate-pulse';

    return (
        <div className="relative"
            onMouseEnter={() => setShowPulseDetails(true)}
            onMouseLeave={() => setShowPulseDetails(false)}>
            <div className="flex items-center gap-4 cursor-pointer">
                <div className="relative w-12 h-12 flex items-center justify-center">
                    <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 48 48">
                        <circle cx="24" cy="24" r="20" className="stroke-slate-200 fill-none" strokeWidth="2" />
                        <circle cx="24" cy="24" r="14" className="stroke-slate-200 fill-none" strokeWidth="2" />
                        <circle
                            cx="24" cy="24" r="20"
                            className="stroke-emerald-500 fill-none transition-all duration-1000 ease-out"
                            strokeWidth="2"
                            strokeDasharray="126"
                            strokeDashoffset={126 - (126 * outerProgress) / 100}
                            strokeLinecap="round"
                        />
                        <circle
                            cx="24" cy="24" r="14"
                            className="stroke-emerald-400 fill-none transition-all duration-1000 ease-out"
                            strokeWidth="2"
                            strokeDasharray="88"
                            strokeDashoffset={88 - (88 * middleProgress) / 100}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className={`w-3 h-3 rounded-full shadow-sm transition-all duration-500 ${centerColor} z-10`}></div>
                </div>
                <div className="text-left hidden sm:block">
                    <div className="text-xs font-bold text-slate-600">{streak} Day Streak</div>
                    <div className="text-[10px] text-slate-400">{Math.round(totalProgress * 100)}% Complete</div>
                </div>
            </div>
            <div className={`absolute top-14 right-0 w-72 bg-white/95 backdrop-blur-xl p-5 rounded-2xl border border-amber-100 shadow-2xl transform transition-all duration-300 origin-top-right z-50 ${showPulseDetails ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'}`}>
                <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
                    <div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Flow Streak</div>
                        <div className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                            {streak} <span className="text-sm font-normal text-slate-500">Days</span>
                        </div>
                    </div>
                    <Trophy size={24} className={streak > 10 ? "text-emerald-500" : "text-slate-300"} />
                </div>
                <div className="text-xs text-slate-400 text-center italic">Check off tasks in "Today's Goals" below to fill the rings.</div>
            </div>
        </div>
    );
};

export const MiniPulseWidget = ({ streak }) => {
    return (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 rounded-full border border-yellow-100">
            <div className={`w-2 h-2 rounded-full animate-pulse ${streak > 10 ? 'bg-emerald-500' : 'bg-yellow-500'}`}></div>
            <span className="text-xs font-bold text-slate-600">{streak} Day Streak</span>
        </div>
    );
};

export default UnifiedPulseWidget;
