import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

const ActivityHeatmap: React.FC = () => {
    const { userStats } = useAuth();

    // Generate last 365 days for a full year view
    const days = useMemo(() => {
        const d = [];
        const now = new Date();

        // Show full year (52 weeks * 7 days = 364, close to 365)
        const totalDays = 52 * 7;

        for (let i = 0; i < totalDays; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() - (totalDays - 1 - i));
            const dateStr = date.toISOString().split('T')[0];
            d.push(dateStr);
        }
        return d;
    }, []);

    const getColor = (count: number) => {
        if (!count) return 'bg-slate-200/50';
        if (count >= 5) return 'bg-theme-primary';
        if (count >= 3) return 'bg-theme-primary/70';
        return 'bg-theme-primary/40';
    };

    return (
        <div className="w-full">
            <div className="grid grid-rows-7 grid-flow-col gap-1.5 w-full">
                {days.map((date) => {
                    const count = userStats?.activityHistory?.[date] || 0;
                    return (
                        <div
                            key={date}
                            className={`aspect-square rounded-[2px] ${getColor(count)} transition-all hover:scale-125 cursor-help`}
                            title={`${date}: ${count} tasks`}
                        ></div>
                    );
                })}
            </div>
        </div>
    );
};

export default ActivityHeatmap;
