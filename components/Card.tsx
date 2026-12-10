import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    onClick?: () => void;
    hoverClassName?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '', style, onClick, hoverClassName = 'hover:bg-white/20' }) => {
    return (
        <div 
            className={`bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl transition-colors ${hoverClassName} ${className}`}
            style={style}
            onClick={onClick}
        >
            {children}
        </div>
    );
};

export default Card;