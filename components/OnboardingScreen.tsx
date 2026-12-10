
import React, { useState, useEffect, useRef } from 'react';

import image1 from '../onboarding/1.jpg';
import image2 from '../onboarding/2.jpg';
import image3 from '../onboarding/3.jpg';
import image4 from '../onboarding/4.jpg';
import image5 from '../onboarding/5.jpg';
import image6 from '../onboarding/6.jpg';

const images = [
    image1,
    image2,
    image3,
    image4,
    image5,
    image6,
];

interface OnboardingScreenProps {
    onComplete: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isExiting, setIsExiting] = useState(false);
    const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);
    
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const resetTimeout = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
         if (!isExiting) {
            timeoutRef.current = setTimeout(
                () => setActiveIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1)),
                4000
            );
        }
    };

    useEffect(() => {
        const handleResize = () => {
            setIsDesktop(window.innerWidth >= 768);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        resetTimeout();
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [activeIndex, isExiting]);

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = () => {
        if (touchStartX.current === 0) return;
        const diff = touchStartX.current - touchEndX.current;
        if (diff > 50) { // Swiped left
            setActiveIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
        } else if (diff < -50) { // Swiped right
            setActiveIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
        }
        touchStartX.current = 0;
        touchEndX.current = 0;
    };
    
    const handleExploreClick = () => {
        setIsExiting(true);
    };

    const handleTransitionEnd = () => {
        if (isExiting) {
            onComplete();
        }
    };
    
    const getDotStyle = (index: number) => {
        const distance = Math.abs(activeIndex - index);
        const isActive = distance === 0;

        let transform = `scale(${1 - distance * 0.2}) translateY(-${distance * 4}px)`;
        if(isActive) transform = 'scale(1.2) translateY(-8px)';

        return {
            transform,
            opacity: isActive ? 1 : 1 - distance * 0.25,
            backgroundColor: isActive ? 'white' : 'rgba(255, 255, 255, 0.5)',
        };
    };

    const MobileView = () => (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
            <div
                className="flex h-full transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
                {images.map((src, index) => (
                    <div
                        key={index}
                        className="w-full h-full flex-shrink-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${src})` }}
                        aria-hidden={activeIndex !== index}
                    />
                ))}
            </div>
            <div className="absolute inset-0 bg-black/40" />
        </div>
    );

    const DesktopView = () => {
        const slideRef = useRef<HTMLDivElement>(null);

        const [slideWidth, setSlideWidth] = useState(() => {
            if (typeof window === 'undefined') return 0;
            const initialHeight = Math.min(window.innerHeight * 0.75, 680);
            return initialHeight * (9 / 16);
        });

        useEffect(() => {
            const observer = new ResizeObserver(entries => {
            if (entries[0] && entries[0].contentRect.width > 0) {
                setSlideWidth(entries[0].contentRect.width);
            }
            });
            if (slideRef.current) observer.observe(slideRef.current);
            return () => observer.disconnect();
        }, []);

        const desktopSlideGap = 32;

        // Center the active slide relative to the viewport
        const trackStyle: React.CSSProperties = {
            gap: `${desktopSlideGap}px`,
            transform: `translateX(calc((100vw - ${slideWidth}px) / 2 - ${activeIndex * (slideWidth + desktopSlideGap)}px))`,
            transition: 'transform 700ms cubic-bezier(0.4, 0, 0.2, 1)',
        };

        return (
            <>
            <div
                className="absolute inset-0 w-full h-full bg-cover bg-center transition-opacity duration-700 ease-in-out"
                style={{
                backgroundImage: `url(${images[0]})`,
                filter: 'blur(20px) brightness(0.5)',
                }}
            />
            <div className="absolute inset-0 bg-black/40" />

            <div
                className="absolute inset-0 w-full h-full flex items-center overflow-hidden"
                style={{
                maskImage: 'linear-gradient(to right, transparent, black 25%, black 75%, transparent)',
                WebkitMaskImage: 'linear-gradient(to right, transparent, black 25%, black 75%, transparent)',
                }}
            >
                <div className="flex items-center" style={trackStyle}>
                {images.map((src, index) => {
                    const isActive = activeIndex === index;
                    return (
                    <div
                        key={index}
                        ref={index === 0 ? slideRef : null}
                        className="flex-shrink-0 h-[75vh] max-h-[680px] aspect-[9/16] rounded-3xl overflow-hidden"
                        style={{
                        transform: isActive ? 'scale(1)' : 'scale(0.85)',
                        opacity: isActive ? 1 : 0.4,
                        boxShadow: isActive ? '0 0 30px rgba(0,0,0,0.5)' : 'none',
                        transition:
                            'transform 700ms cubic-bezier(0.4, 0, 0.2, 1), opacity 700ms cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        aria-hidden={!isActive}
                    >
                        {/* Apply blur to the inner image layer, not the rounded wrapper */}
                        <div
                        className="w-full h-full bg-cover bg-center"
                        style={{
                            backgroundImage: `url(${src})`,
                            filter: isActive ? 'none' : 'blur(4px)',
                            transition: 'filter 700ms cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        />
                    </div>
                    );
                })}
                </div>
            </div>

            {/* Decorative frame */}
            <div
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[calc(75vh_+_16px)] max-h-[696px] aspect-[9/16] border-2 border-blue-400/30 rounded-[2rem] shadow-2xl shadow-blue-500/10"
            />
            </>
        );
    };


    return (
        <div
            className={`fixed inset-0 z-50 bg-black transition-all duration-700 ease-in-out ${
                isExiting ? (isDesktop ? 'opacity-0' : 'translate-y-full') : 'opacity-100 translate-y-0'
            }`}
            onTransitionEnd={handleTransitionEnd}
        >
            <div
                className="w-full h-full"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {isDesktop ? <DesktopView /> : <MobileView />}
            </div>

            {/* Common UI Elements */}
            <div className="absolute z-10 bottom-0 left-0 right-0 flex flex-col items-center justify-end pb-12 md:pb-28">
                <div className="relative mb-24">
                    <button 
                        onClick={handleExploreClick}
                        className="relative z-10 px-10 py-3 text-lg font-bold text-white bg-white/10 border border-white/20 rounded-full backdrop-blur-md shadow-lg transition-transform active:scale-95 hover:bg-white/20"
                    >
                        Explore
                    </button>
                    <div 
                        className="absolute -inset-1 rounded-full blur-lg opacity-70 animate-pulse"
                        style={{ background: 'linear-gradient(45deg, #a855f7, #ec4899)' }}
                        aria-hidden="true"
                    />
                </div>
                <div className="flex items-end justify-center gap-2 h-10 translate-y-8">
                    {images.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setActiveIndex(index)}
                            className="w-2 h-2 rounded-full transition-all duration-300 ease-bounce"
                            style={getDotStyle(index)}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default OnboardingScreen;
