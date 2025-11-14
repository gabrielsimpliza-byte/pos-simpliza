import React from 'react';

interface ToggleProps {
    label: string;
    enabled: boolean;
    onToggle: () => void;
}

const Toggle: React.FC<ToggleProps> = ({ label, enabled, onToggle }) => (
    <div
        onClick={onToggle}
        className="flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg cursor-pointer"
        role="switch"
        aria-checked={enabled}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') onToggle(); }}
    >
        <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <div className={`w-12 h-6 flex items-center rounded-full p-1 transition duration-300 ${enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}>
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${enabled ? 'translate-x-6' : ''}`} />
        </div>
    </div>
);

export default Toggle;
