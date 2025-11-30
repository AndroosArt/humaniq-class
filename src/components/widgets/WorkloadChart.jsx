import React from 'react';
import { ArrowDown } from 'lucide-react';

const WorkloadChart = () => {
    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center h-full w-full min-h-[250px]">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Monthly Workload (Hours)</h3>
            <div className="flex items-end gap-8 h-40 w-full max-w-xs relative px-4 justify-center">

                {/* Bar 1: Traditional */}
                <div className="flex flex-col items-center gap-3 z-10 group relative w-20">
                    <div className="text-lg font-bold text-slate-600 group-hover:text-rose-500 transition-colors">220h</div>
                    <div className="w-full bg-rose-400 rounded-t-xl hover:bg-rose-500 transition-all shadow-md" style={{ height: '160px' }}></div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Typical<br />Teacher</div>
                </div>

                {/* Bar 2: HumanIQ */}
                <div className="flex flex-col items-center gap-3 z-10 relative w-20">
                    <div className="text-lg font-bold text-emerald-600">170h</div>
                    <div className="w-full bg-emerald-500 rounded-t-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 relative" style={{ height: '120px' }}>
                        {/* Reduction Arrow */}
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce">
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full shadow-sm whitespace-nowrap">-50 Hrs</span>
                            <ArrowDown size={12} className="text-emerald-500 mt-0.5" />
                        </div>
                    </div>
                    <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider text-center">With<br />HumanIQ</div>
                </div>

            </div>
        </div>
    );
};

export default WorkloadChart;
