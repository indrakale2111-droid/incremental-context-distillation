import React from 'react';
import Card from './Card';

interface TokenUsageViewProps {
    ltmTokens: number;
    stmTokens: number;
    hypotheticalTotalTokens: number;
}

const TokenUsageView: React.FC<TokenUsageViewProps> = ({ ltmTokens, stmTokens, hypotheticalTotalTokens }) => {
    const actualTotal = ltmTokens + stmTokens;
    const savings = hypotheticalTotalTokens > 0 ? Math.round((1 - (actualTotal / hypotheticalTotalTokens)) * 100) : 0;
    
    return (
        <Card>
            <div className="p-4">
                <h2 className="font-semibold text-xl text-cyan-400 mb-3">Next Request Tokens</h2>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                        <span className="text-white/80">LTM Tokens</span>
                        <span className="font-bold text-white">{ltmTokens}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-white/80">STM Tokens</span>
                        <span className="font-bold text-white">{stmTokens}</span>
                    </div>
                    <div className="w-full h-px bg-white/10 my-2"></div>
                    <div className="flex justify-between items-center font-bold text-lg">
                        <span className="text-emerald-400">Actual Total</span>
                        <span className="text-emerald-400">{actualTotal}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400">
                        <span className="italic">Hypothetical Full Context</span>
                        <span className="italic">{hypotheticalTotalTokens}</span>
                    </div>
                </div>
                {savings > 0 && (
                    <div className="mt-3 text-center bg-emerald-400/20 text-emerald-300 font-bold py-2 px-3 rounded-lg">
                        {savings}% Token Savings
                    </div>
                )}
            </div>
        </Card>
    );
};

export default TokenUsageView;