import React, { useEffect } from 'react';

interface ImagePreviewModalProps {
    src: string;
    alt: string;
    onClose: () => void;
}

const XIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}>
        <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
      <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
      <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
    </svg>
);

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ src, alt, onClose }) => {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = src;
        link.download = alt || 'generated-image.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
            aria-labelledby="image-preview-title"
            role="dialog"
            aria-modal="true"
        >
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                className="relative z-10 w-full h-full flex flex-col items-center justify-center"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="relative">
                    <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                         <button
                            onClick={handleDownload}
                            className="p-2 rounded-lg text-white bg-black/40 backdrop-blur-sm hover:bg-black/60 transition-colors"
                            aria-label="Download image"
                        >
                            <DownloadIcon className="w-6 h-6" />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg text-white bg-black/40 backdrop-blur-sm hover:bg-black/60 transition-colors"
                            aria-label="Close image preview"
                        >
                            <XIcon className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="max-w-[90vw] max-h-[85vh] p-2 bg-white/5 rounded-lg border border-white/20">
                         <img
                            src={src}
                            alt={alt}
                            className="w-full h-full object-contain"
                        />
                    </div>
                </div>
                
                <p id="image-preview-title" className="text-white/80 mt-2 text-sm text-center truncate max-w-full">{alt}</p>
            </div>
        </div>
    );
};

export default ImagePreviewModal;
