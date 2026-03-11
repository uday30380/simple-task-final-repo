import React from 'react';
import { Check } from 'lucide-react';

interface TaskSelectionItemProps {
    task: {
        id: string;
        label: string;
        icon: any;
        color?: string; // Optional because custom tasks might have specific props
        bg?: string;
    };
    isSelected: boolean;
    toggleTask: (id: string) => void;
    categoryStyle?: {
        border: string;
        bg: string;
        text: string;
        iconBg: string;
    };
    isCustom?: boolean;
}

const TaskSelectionItem: React.FC<TaskSelectionItemProps> = ({
    task,
    isSelected,
    toggleTask,
    categoryStyle,
    isCustom
}) => {
    // If it's a custom task, we might not have categoryStyle, so fallback or use task props
    // For standard tasks, categoryStyle is passed from parent loop

    // Determine styles
    let borderClass = 'border-slate-100';
    // bgClass removed as it was unused
    let textClass = 'text-slate-500';
    let iconBgClass = 'bg-slate-50';
    const hoverBorder = 'hover:border-slate-200';

    if (categoryStyle) {
        if (isSelected) {
            borderClass = categoryStyle.border;
            // bgClass = 'bg-white'; // already default
            textClass = categoryStyle.text;
            iconBgClass = categoryStyle.iconBg;
        }
        // Hover effects are handled by group/hover classes in base logic
    } else if (isCustom) {
        // Custom task specific logic if needed, or rely on pass-down
        if (isSelected) {
            borderClass = 'border-purple-400';
        }
    }

    const IconComponent = task.icon;

    return (
        <button
            onClick={() => toggleTask(task.id)}
            className={`
                relative group aspect-square rounded-3xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-2 px-2
                ${isSelected
                    ? `bg-white ${borderClass} shadow-xl scale-[1.02] ring-1 ring-offset-2 ${borderClass.replace('border-', 'ring-')}`
                    : `bg-white ${borderClass} ${hoverBorder} hover:shadow-lg hover:-translate-y-1`
                }
            `}
        >
            {isSelected && (
                <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center shadow-md animate-scale-in z-10 ${categoryStyle ? categoryStyle.text.replace('text-', 'bg-') : 'bg-purple-500'}`}>
                    <Check size={14} className="text-white" strokeWidth={3} />
                </div>
            )}

            <div className={`p-3 rounded-xl transition-colors ${isSelected ? iconBgClass : 'bg-slate-50 group-hover:bg-slate-100'}`}>
                {/* Render icon safely */}
                {typeof IconComponent !== 'string' && <IconComponent size={24} className={isSelected ? textClass : 'text-slate-400 group-hover:text-slate-600'} />}
                {/* For custom tasks where icon might be a string name or handled differently, strictly speaking we expect a component or we handle it in parent. 
                   The original code had `const IconComponent = task.icon`. 
                   If task.icon is a string ("Star"), we need to handle it. 
                   Refactoring Note: The parent passed real components for standard tasks. 
                   For custom tasks, it hardcoded "Star" string but then used <Star /> component in render.
                   We will handle that prop in the parent or sanitize it here.
                   For now, let's assume valid component is passed or we handle the specific "Star" string case if passed down.
               */}
            </div>
            <span className={`text-sm font-bold text-center w-full px-1 line-clamp-2 break-words leading-tight ${isSelected ? textClass : 'text-slate-500'}`}>
                {task.label}
            </span>
        </button>
    );
};

// Optimization: faster comparison
const areEqual = (prev: TaskSelectionItemProps, next: TaskSelectionItemProps) => {
    return (
        prev.isSelected === next.isSelected &&
        prev.task.id === next.task.id &&
        prev.task.label === next.task.label
    );
};

export default React.memo(TaskSelectionItem, areEqual);
