import React, { useEffect } from 'react';
import { MemoryUnit } from '../types';

interface MemoryModalProps {
    onClose: () => void;
    ltm: string;
    stm: MemoryUnit[];
    onForgetTurn: (turnId: string) => void;
    onScrollToTurn: (turnId: string) => void;
}

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);

const MemoryModal: React.FC<MemoryModalProps> = ({ onClose, ltm, stm, onForgetTurn, onScrollToTurn }) => {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    // Group STM into pairs of (user, assistant) turns
    const stmTurns: { user: MemoryUnit, ai?: MemoryUnit }[] = [];
    for (let i = 0; i < stm.length; i++) {
        const current = stm[i];
        if (current.role === 'user') {
            const next = stm[i + 1];
            if (next && next.role === 'assistant') {
                stmTurns.push({ user: current, ai: next });
                i++; // Skip next one since it's paired
            } else {
                 stmTurns.push({ user: current }); // User message without a reply yet
            }
        }
    }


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
                        <h2 id="modal-title" className="font-semibold text-xl bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-fuchsia-400">
                            Full Memory State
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

                    <div className="p-6 flex-grow overflow-y-auto space-y-6 custom-scrollbar">
                        {/* LTM Section */}
                        <div>
                            <h3 className="text-xl font-semibold text-white mb-3 sticky top-0 bg-white/10 backdrop-blur-sm py-2 -mx-6 px-6">Long-Term Memory (LTM)</h3>
                            <div className="p-4 bg-white/5 rounded-xl text-base text-white/90 whitespace-pre-wrap">
                                {ltm || <span className="italic text-white/50">No long-term summary yet.</span>}
                            </div>
                        </div>

                        {/* STM Section */}
                        <div>
                             <h3 className="text-xl font-semibold text-white mb-3 sticky top-14 bg-white/10 backdrop-blur-sm py-2 -mx-6 px-6">Short-Term Memory (STM)</h3>
                            <div className="space-y-3">
                                {stmTurns.length > 0 ? stmTurns.map(({ user, ai }) => (
                                    <div 
                                        key={user.id} 
                                        className="group relative bg-white/5 p-4 rounded-lg text-base transition-colors cursor-pointer"
                                        onClick={() => {
                                            onScrollToTurn(user.id);
                                            onClose();
                                        }}
                                    >
                                        <div className="flex items-start gap-3">
                                            <span className="font-bold text-sky-400 flex-shrink-0">User:</span>
                                            <div className="flex-grow text-white/90">
                                                {user.text && <p>{user.text}</p>}
                                                {user.imageFileName && (
                                                    <p className="text-xs italic text-sky-300/70 mt-1.5">[Attached image: {user.imageFileName}]</p>
                                                )}
                                            </div>
                                        </div>
                                        {ai && (
                                            <div className="flex items-start gap-3 mt-3">
                                                <span className="font-bold text-fuchsia-400 flex-shrink-0">AI:</span>
                                                <div className="flex-grow text-white/90">
                                                    {ai.text && <p>{ai.text}</p>}
                                                    {ai.imageFileName && (
                                                        <p className="text-xs italic text-fuchsia-300/70 mt-1.5">[Generated image: {ai.imageFileName}]</p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onForgetTurn(user.id);
                                            }}
                                            className="absolute top-2 right-2 p-1.5 text-white/40 rounded-md opacity-0 group-hover:opacity-100 hover:bg-rose-500/20 hover:text-rose-400 transition-all"
                                            aria-label="Forget this turn"
                                        >
                                            <TrashIcon/>
                                        </button>
                                    </div>
                                )) : <div className="text-center italic text-white/50 py-4">Waiting for conversation...</div>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MemoryModal;