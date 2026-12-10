import React from 'react';

const ThinkingAvatar: React.FC = () => {
    return (
        <div className="relative w-8 h-8 rounded-full flex-shrink-0 overflow-hidden">
            {/* Base static gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-sky-500 to-fuchsia-500"></div>

            {/* Swirling highlights create a dynamic "thinking" effect */}
            <div className="absolute inset-0 animate-spin-slow">
                <div 
                    className="absolute top-0 left-0 w-3/4 h-3/4 rounded-full"
                    style={{ background: 'radial-gradient(circle at top left, rgba(255, 255, 255, 0.4), transparent 50%)' }}
                />
            </div>
             <div className="absolute inset-0 animate-spin-slow [animation-direction:reverse] [animation-duration:4s]">
                <div 
                    className="absolute bottom-0 right-0 w-2/3 h-2/3 rounded-full"
                    style={{ background: 'radial-gradient(circle at bottom right, rgba(255, 255, 255, 0.3), transparent 60%)' }}
                />
            </div>
        </div>
    );
};

export default ThinkingAvatar;
