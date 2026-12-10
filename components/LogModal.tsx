import React, { useEffect, useState } from 'react';
import { LogEntry, LogType } from '../types';

interface LogModalProps {
    onClose: () => void;
    logs: LogEntry[];
}

const getLogColor = (type: LogType) => {
    switch (type) {
        case LogType.SUCCESS: return 'text-emerald-400';
        case LogType.API_RESPONSE: return 'text-teal-400';
        case LogType.WARNING: return 'text-amber-400';
        case LogType.ERROR: return 'text-rose-400';
        case LogType.SYSTEM: return 'text-fuchsia-400';
        case LogType.API_REQUEST: return 'text-sky-400';
        case LogType.INFO:
        default:
            return 'text-slate-400';
    }
};

const getFilterPillStyle = (type: LogType, isActive: boolean) => {
    const baseStyle = 'px-2.5 py-1 text-xs font-medium rounded-full cursor-pointer transition-all border active:scale-95';
    if (!isActive) {
        return `${baseStyle} bg-transparent border-white/20 text-white/60 hover:bg-white/10 hover:text-white`;
    }
    switch (type) {
        case LogType.SUCCESS:
            return `${baseStyle} bg-emerald-500/20 border-emerald-500/40 text-emerald-300`;
        case LogType.API_RESPONSE:
            return `${baseStyle} bg-teal-500/20 border-teal-500/40 text-teal-300`;
        case LogType.WARNING:
            return `${baseStyle} bg-amber-500/20 border-amber-500/40 text-amber-300`;
        case LogType.ERROR:
            return `${baseStyle} bg-rose-500/20 border-rose-500/40 text-rose-300`;
        case LogType.SYSTEM:
            return `${baseStyle} bg-fuchsia-500/20 border-fuchsia-500/40 text-fuchsia-300`;
        case LogType.API_REQUEST:
            return `${baseStyle} bg-sky-500/20 border-sky-500/40 text-sky-300`;
        case LogType.INFO:
        default:
            return `${baseStyle} bg-slate-500/20 border-slate-500/40 text-slate-300`;
    }
}

const LogModal: React.FC<LogModalProps> = ({ onClose, logs }) => {
    const [activeFilters, setActiveFilters] = useState<LogType[]>([]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    const handleFilterToggle = (filterType: LogType) => {
        setActiveFilters(prev =>
            prev.includes(filterType)
                ? prev.filter(f => f !== filterType)
                : [...prev, filterType]
        );
    };

    const filteredLogs = activeFilters.length === 0
        ? logs
        : logs.filter(log => activeFilters.includes(log.type));

    const allLogTypes = Object.values(LogType);

    return (
        <div
            className="fixed inset-0 z-40 animate-fade-in"
            aria-labelledby="modal-title"
            role="dialog"
            aria-modal="true"
        >
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-md"
                onClick={onClose}
                aria-hidden="true"
            />
            <div className="relative z-50 flex items-center justify-center min-h-screen p-6">
                <div
                    className="w-full max-w-4xl h-[80vh] flex flex-col rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl text-white"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 flex-shrink-0">
                        <h2 id="modal-title" className="font-semibold text-xl bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-sky-400">
                            System Log
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            aria-label="Close modal"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="px-6 py-3 border-b border-white/10 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-white/80 mr-2">Filter by:</span>
                        {allLogTypes.map(type => (
                            <button
                                key={type}
                                onClick={() => handleFilterToggle(type)}
                                className={getFilterPillStyle(type, activeFilters.includes(type))}
                                aria-pressed={activeFilters.includes(type)}
                            >
                                {type.replace('_', ' ')}
                            </button>
                        ))}
                        {activeFilters.length > 0 && (
                            <button
                                onClick={() => setActiveFilters([])}
                                className="text-xs text-rose-400 hover:underline ml-auto"
                                title="Clear all filters"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <div className="p-6 flex-grow overflow-y-auto text-sm font-mono custom-scrollbar">
                        {filteredLogs.map(log => (
                             <div key={log.id} className="flex flex-col sm:flex-row sm:items-start mb-3 sm:mb-1">
                                <div className="flex-shrink-0">
                                    <span className="text-slate-500 mr-4">{log.timestamp}</span>
                                    <span className={`${getLogColor(log.type)} font-semibold sm:w-32 sm:flex-shrink-0 sm:mr-4`}>[{log.type}]</span>
                                </div>
                                <p className="break-words text-white/90 mt-1 sm:mt-0 flex-1">{log.message}</p>
                            </div>
                        ))}
                         {filteredLogs.length === 0 && logs.length > 0 && (
                            <div className="text-center text-slate-400 italic mt-8">
                                No logs match the current filter.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LogModal;