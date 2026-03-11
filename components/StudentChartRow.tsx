import React from 'react';
import { Check } from 'lucide-react';

interface StudentChartRowProps {
    day: string;
    index: number;
    displayTasks: any[];
    dayData: Record<string, boolean>;
    toggleHabit: (day: string, habitId: string) => void;
    habitColorMap: Record<string, string>;
}

const StudentChartRow: React.FC<StudentChartRowProps> = ({
    day,
    index,
    displayTasks,
    dayData,
    toggleHabit,
    habitColorMap
}) => {
    return (
        <tr className={`
            group transition-colors
            ${index % 2 === 0 ? 'bg-white/40' : 'bg-white/60'}
            hover:bg-white
        `}>
            <td className={`
                p-4 sticky left-0 z-10 border-r border-slate-100/50 transition-colors
                ${index % 2 === 0 ? 'bg-white/90' : 'bg-slate-50/90'}
                group-hover:bg-white
                font-bold text-slate-700 text-sm
                shadow-[4px_0_24px_rgba(0,0,0,0.02)]
            `}>
                {day}
            </td>
            {displayTasks.map(h => {
                const isChecked = dayData?.[h.id];
                return (
                    <td key={h.id} className="p-3 text-center">
                        <button
                            onClick={() => toggleHabit(day, h.id)}
                            className={`
                                w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 mx-auto
                                ${isChecked
                                    ? `text-white shadow-lg shadow-theme-primary/20 scale-100 font-bold`
                                    : 'bg-slate-100/50 text-slate-300 hover:bg-slate-100 hover:scale-110 hover:shadow-md'}
                            `}
                            style={isChecked ? {
                                background: habitColorMap[h.id] || '#6366f1',
                                boxShadow: `0 4px 12px ${habitColorMap[h.id]}60`
                            } : {}}
                            aria-label={`Toggle ${h.label} for ${day}`}
                        >
                            {isChecked ? (
                                <Check size={24} strokeWidth={3} className="drop-shadow-md animate-bounce-short" />
                            ) : (
                                <div className={`w-3 h-3 rounded-full bg-slate-200 transition-colors group-hover:bg-slate-300`}></div>
                            )}
                        </button>
                    </td>
                );
            })}
        </tr>
    );
};

// Compare function to strictly control re-renders
const areEqual = (prev: StudentChartRowProps, next: StudentChartRowProps) => {
    // If the day is different, re-render (shouldn't happen for same row index)
    if (prev.day !== next.day) return false;
    // If table config changes
    if (prev.displayTasks !== next.displayTasks) return false;
    // If the data for this specific day changes, re-render
    if (prev.dayData !== next.dayData) return false;
    // If index toggles (e.g. resort)
    if (prev.index !== next.index) return false;

    return true;
};

export default React.memo(StudentChartRow, areEqual);
