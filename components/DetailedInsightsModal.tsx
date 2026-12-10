import React, { useEffect } from 'react';
import { Stats } from '../types';

interface DetailedInsightsModalProps {
    onClose: () => void;
    stats: Stats;
}

const DetailedInsightsModal: React.FC<DetailedInsightsModalProps> = ({ onClose, stats }) => {
    const costSaved = stats.hypotheticalSessionCost - stats.actualSessionCost;
    const percentageSaved = stats.hypotheticalSessionCost > 0 ? (costSaved / stats.hypotheticalSessionCost) * 100 : 0;

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
          if (e.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
      }, [onClose]);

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
                    className="w-full max-w-2xl rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl text-white"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                        <h2 id="modal-title" className="font-semibold text-xl bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                            Session Cost Analysis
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

                    <div className="p-6 space-y-6">
                        <p className="text-center text-sm text-white/80 -mt-2">Comparing this session's cost with a full-context approach.</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
                            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl">
                                <h3 className="text-md text-white/90 mb-2">Actual Cost (With Distillation)</h3>
                                <p className="text-3xl font-bold text-emerald-400">
                                    ${stats.actualSessionCost.toFixed(6)}
                                </p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl">
                                <h3 className="text-md text-white/90 mb-2">Hypothetical Cost (Full Context)</h3>
                                <p className="text-3xl font-bold text-white/70">
                                    ${stats.hypotheticalSessionCost.toFixed(6)}
                                </p>
                            </div>
                        </div>

                        <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-xl text-center">
                            <h3 className="text-lg text-emerald-300 mb-2">Total Estimated Savings</h3>
                            <p className="text-4xl font-bold text-emerald-200 mb-2">
                                ${costSaved.toFixed(6)}
                            </p>
                            <p className="text-xl font-semibold text-emerald-300">
                                ({Math.round(percentageSaved)}% saved)
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetailedInsightsModal;