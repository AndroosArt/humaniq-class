import React from 'react';
import { Target, Check } from 'lucide-react';

const GoalsWidget = ({ tasks, onToggle }) => {
    const activeTasks = tasks.filter(t => !t.done);
    const sortedTasks = [...tasks].sort((a, b) => Number(a.done) - Number(b.done));

    return (
        <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-2xl p-4 shadow-sm h-full flex flex-col">
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                    <Target size={14} className="text-emerald-600" />
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Focus Goals</span>
                </div>
                <span className="text-[10px] text-slate-400">{activeTasks.length} Remaining</span>
            </div>

            <div className="space-y-1.5 overflow-y-auto no-scrollbar flex-1">
                {sortedTasks.slice(0, 5).map((task, index) => {
                    return (
                        <div
                            key={task.id}
                            onClick={() => onToggle(task.id)}
                            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all duration-200 group
                            ${task.done ? 'opacity-50 hover:opacity-80' : 'hover:bg-slate-50'}
                        `}
                        >
                            <div className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center transition-colors
                            ${task.done ? 'bg-emerald-100 border-emerald-200 text-emerald-600' : 'border-slate-300 group-hover:border-emerald-400 bg-white'}
                        `}>
                                {task.done && <Check size={10} />}
                            </div>
                            <span className={`text-xs font-medium truncate ${task.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                {task.label}
                            </span>
                        </div>
                    );
                })}
            </div>
            {sortedTasks.length > 5 && (
                <div className="text-[10px] text-center text-slate-400 pt-2 border-t border-slate-100 mt-2">
                    + {sortedTasks.length - 5} more
                </div>
            )}
        </div>
    );
};

export default GoalsWidget;
