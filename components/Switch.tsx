import React from 'react';

interface SwitchProps {
    label: string;
    enabled: boolean;
    onChange: (enabled: boolean) => void;
}

const AnimatedDot: React.FC = () => (
    <div className="relative w-full h-full rounded-full overflow-hidden">
        {/* Base static gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400 to-fuchsia-400"></div>

        {/* Swirling highlights */}
        <div className="absolute inset-0 animate-spin-slow">
            <div
                className="absolute top-0 left-0 w-3/4 h-3/4 rounded-full"
                style={{ background: 'radial-gradient(circle at top left, rgba(255, 255, 255, 0.5), transparent 60%)' }}
            />
        </div>
        <div className="absolute inset-0 animate-spin-slow [animation-direction:reverse] [animation-duration:4s]">
            <div
                className="absolute bottom-0 right-0 w-2/3 h-2/3 rounded-full"
                style={{ background: 'radial-gradient(circle at bottom right, rgba(255, 255, 255, 0.4), transparent 70%)' }}
            />
        </div>
    </div>
);


const Switch: React.FC<SwitchProps> = ({ label, enabled, onChange }) => {
    return (
        <label className="flex items-center cursor-pointer">
            <span className="mr-3 text-sm font-medium text-white/80">{label}</span>
            <div className="relative">
                <input type="checkbox" className="sr-only" checked={enabled} onChange={(e) => onChange(e.target.checked)} />
                <div className={`block w-11 h-6 rounded-full transition-colors duration-200 ease-in-out ${enabled ? 'bg-white/30' : 'bg-white/20'}`}></div>
                <div className={`dot absolute left-1 top-1 w-4 h-4 rounded-full transition-transform duration-300 ease-bounce ${enabled ? 'translate-x-5' : ''}`}>
                   {enabled ? <AnimatedDot /> : <div className="bg-white w-full h-full rounded-full"></div>}
                </div>
            </div>
        </label>
    );
};

export default Switch;