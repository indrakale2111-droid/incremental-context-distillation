import React from 'react';
import { MemoryUnit } from '../types';
import Card from './Card';

interface MemoryViewProps {
    ltm: string;
    stm: MemoryUnit[];
    onForgetTurn: (turnId: string) => void;
    onClick?: () => void;
    onScrollToTurn: (turnId: string) => void;
}

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);

const MemoryView: React.FC<MemoryViewProps> = ({ ltm, stm, onForgetTurn, onClick, onScrollToTurn }) => {
    // Group STM into pairs of (user, assistant) turns
    const stmTurns = [];
    for (let i = 0; i < stm.length; i += 2) {
        const user = stm[i];
        const ai = stm[i + 1]; // This will be undefined if there's an odd number of messages
        if (user && user.role === 'user') {
            stmTurns.push({ user, ai });
        }
    }

    return (
        <Card 
            className="flex flex-col max-h-[60vh] group"
            onClick={onClick}
        >
            <div className="p-4 border-b border-white/10">
                <h2 className="font-semibold text-xl text-cyan-400">Memory State</h2>
            </div>
            <div 
                className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar"
                // Stop click propagation to allow text selection without opening the modal
                onClick={(e) => { if (onClick) e.stopPropagation(); }}
            >
                <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Long-Term Memory (LTM)</h3>
                    <div className="p-3 bg-white/5 backdrop-blur-sm rounded-xl text-sm text-white/80 max-h-48 overflow-y-auto custom-scrollbar">
                        {ltm || <span className="italic text-white/50">No long-term summary yet.</span>}
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Short-Term Memory (STM)</h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
                        {stmTurns.length > 0 ? stmTurns.map(({ user, ai }) => {
                            const userText = `${user.text}${user.imageFileName ? ` [Attached image: ${user.imageFileName}]` : ''}`;
                            const aiText = ai ? `${ai.text}${ai.imageFileName ? ` [Generated image: ${ai.imageFileName}]` : ''}` : '';

                            return (
                                <div 
                                    key={user.id} 
                                    className="group relative bg-white/5 p-3 rounded-lg text-sm transition-colors cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onScrollToTurn(user.id);
                                    }}
                                >
                                    <div className="flex items-start gap-2">
                                        <span className="font-bold text-sky-400 flex-shrink-0">User:</span>
                                        <p className="flex-grow text-white/80 truncate">{userText}</p>
                                    </div>
                                    {ai && (
                                        <div className="flex items-start gap-2 mt-2">
                                            <span className="font-bold text-fuchsia-400 flex-shrink-0">AI:</span>
                                            <p className="flex-grow text-white/80 truncate">{aiText}</p>
                                        </div>
                                    )}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onForgetTurn(user.id);
                                        }}
                                        className="absolute top-2 right-2 p-1 text-white/40 rounded-md opacity-0 group-hover:opacity-100 hover:bg-rose-500/20 hover:text-rose-400 transition-all"
                                        aria-label="Forget this turn"
                                    >
                                        <TrashIcon />
                                    </button>
                                </div>
                            );
                        }) : <span className="italic text-white/50">Waiting for conversation...</span>}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default MemoryView;