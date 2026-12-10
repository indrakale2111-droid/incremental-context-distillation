import React, { useEffect, useRef } from 'react';
import { LogEntry, LogType } from '../types';
import Card from './Card';

interface LogViewProps {
    logs: LogEntry[];
    onClick?: () => void;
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

const LogView: React.FC<LogViewProps> = ({ logs, onClick }) => {
    const logContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <Card
            className="flex flex-col h-64 group"
            onClick={onClick}
        >
             <div className="p-4 border-b border-white/10 flex justify-between items-center">
                <h2 className="font-semibold text-xl text-emerald-400">System Log</h2>
            </div>
            <div 
                ref={logContainerRef} 
                className="flex-grow overflow-y-auto p-4 text-sm font-mono custom-scrollbar"
                // Stop click propagation to allow text selection without opening the modal
                onClick={(e) => { if (onClick) e.stopPropagation(); }}
            >
                {logs.map(log => (
                    <div key={log.id} className="flex gap-2">
                        <span className="text-slate-500">{log.timestamp}</span>
                        <span className={`${getLogColor(log.type)} font-semibold`}>[{log.type}]</span>
                        <p className="flex-1 break-words text-white/90">{log.message}</p>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default LogView;