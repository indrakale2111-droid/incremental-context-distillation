


import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import Card from './Card';
import Switch from './Switch';
import ThinkingAvatar from './ThinkingAvatar';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Add type definitions for the Web Speech API to resolve TypeScript errors.
// These interfaces are not part of the standard DOM typings.
interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onend: (() => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    start(): void;
    stop(): void;
}

interface SpeechRecognitionStatic {
    new(): SpeechRecognition;
}

interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message: string;
}

declare global {
    interface Window {
        SpeechRecognition: SpeechRecognitionStatic;
        webkitSpeechRecognition: SpeechRecognitionStatic;
    }
}

interface ChatInterfaceProps {
    history: ChatMessage[];
    onSendMessage: (message: string, imageFile?: File | null) => void;
    isLoading: boolean;
    whatIfLTM: boolean;
    setWhatIfLTM: (value: boolean) => void;
    whatIfSTM: boolean;
    setWhatIfSTM: (value: boolean) => void;
    followUpContext: { messageId: string; text: string; image?: { dataUrl: string, fileName: string } } | null;
    setFollowUpContext: (context: { messageId: string; text: string; image?: { dataUrl: string, fileName: string } } | null) => void;
    scrollToMessageId: string | null;
    onScrollComplete: () => void;
    onImageClick: (src: string, alt: string) => void;
    onSaveSession: () => void;
    onLoadSession: (fileContent: string) => void;
}

const PlusIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
    </svg>
);

const ToolsIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
      <path d="M10 3.75a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Z" />
      <path fillRule="evenodd" d="M10 2a.75.75 0 0 1 .75.75v.518a3 3 0 0 1 2.53 1.956l.228.683a.75.75 0 0 1-1.423.474l-.228-.683a1.5 1.5 0 0 0-1.265-.978V7.25a.75.75 0 0 1-1.5 0V4.532a1.5 1.5 0 0 0-1.265.978l-.228.683a.75.75 0 1 1-1.423-.474l.228-.683A3 3 0 0 1 8.5 3.268V2.75A.75.75 0 0 1 10 2ZM5.158 8.042a.75.75 0 0 1 .75-.75h8.184a.75.75 0 0 1 .75.75v3.668a.75.75 0 0 1-.75.75h-2.184a.75.75 0 0 0 0 1.5h2.184a2.25 2.25 0 0 0 2.25-2.25V8.042a2.25 2.25 0 0 0-2.25-2.25H5.908a2.25 2.25 0 0 0-2.25 2.25v3.668a2.25 2.25 0 0 0 2.25 2.25h2.184a.75.75 0 1 0 0-1.5H5.908a.75.75 0 0 1-.75-.75V8.042Z" clipRule="evenodd" />
      <path d="M10 18a.75.75 0 0 1-.75-.75v-1.5a.75.75 0 0 1 1.5 0v1.5A.75.75 0 0 1 10 18Z" />
    </svg>
);

const MagicWandIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M9.53 2.322a.75.75 0 0 1 .94 0l.71.711a.75.75 0 0 1 0 .94l-1.12 1.12a.75.75 0 0 1-.94 0l-.71-.71a.75.75 0 0 1 0-.94l1.12-1.121ZM11.65 3.843a.75.75 0 0 1 0 .94l-1.12 1.12a.75.75 0 0 1-.94 0l-.71-.71a.75.75 0 0 1 0-.94l1.12-1.12a.75.75 0 0 1 .94 0l.71.711ZM5.322 8.47a.75.75 0 0 1 .94 0l.71.71a.75.75 0 0 1 0 .94l-1.12 1.12a.75.75 0 0 1-.94 0l-.71-.71a.75.75 0 0 1 0-.94l1.12-1.12ZM7.443 9.99a.75.75 0 0 1 0 .94l-1.12 1.12a.75.75 0 0 1-.94 0l-.71-.71a.75.75 0 0 1 0-.94l1.12-1.12a.75.75 0 0 1 .94 0l.71.711ZM13.01 3.14a.75.75 0 0 1 .83-.21l.758.286a.75.75 0 0 1 .21.83l-.286.758a.75.75 0 0 1-.83.21l-.758-.286a.75.75 0 0 1-.21-.83l.286-.758ZM15.29 4.99a.75.75 0 0 1 .21.83l-.286.758a.75.75 0 0 1-.83.21l-.758-.286a.75.75 0 0 1-.21-.83l.286-.758a.75.75 0 0 1 .83-.21l.758.286ZM14.07 9.17a1.5 1.5 0 0 0-2.09-2.113l-6.142 2.303a1.5 1.5 0 0 0-1.026 1.83l.12.318a1.5 1.5 0 0 0 1.83 1.027l6.142-2.303a1.5 1.5 0 0 0 2.113-2.09l-.12-.318ZM15.42 12.83a.75.75 0 0 1 .21.83l-.286.758a.75.75 0 0 1-.83.21l-.758-.286a.75.75 0 0 1-.21-.83l.286-.758a.75.75 0 0 1 .83-.21l.758.286Z" clipRule="evenodd" />
        <path d="M4.58 13.39a.75.75 0 0 0-1.06 1.06l.71.71a.75.75 0 0 0 1.06 0l-.71-.71ZM6.02 12.71a.75.75 0 0 1 1.06 0l-.71.71a.75.75 0 0 1-1.06-1.06l.71-.71Z" />
    </svg>
);

const MicrophoneIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
      <path d="M7 4a3 3 0 0 1 6 0v6a3 3 0 1 1-6 0V4Z" />
      <path d="M5.5 8.5a2.5 2.5 0 0 1 2-2.45V6h-1.5a.75.75 0 0 1 0-1.5h4.5a.75.75 0 0 1 0 1.5H12.5v.05a2.5 2.5 0 0 1 2 2.45v3a2.5 2.5 0 0 1-2 2.45V16h1.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5H8v-.05a2.5 2.5 0 0 1-2-2.45v-3Z" />
    </svg>
);

const AudioVisualizerIcon: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`audio-visualizer flex items-center justify-center h-5 w-5 ${className}`}>
        <span></span>
        <span></span>
        <span></span>
    </div>
);


const CopyIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
      <path d="M7 3.5A1.5 1.5 0 0 1 8.5 2h3.879a1.5 1.5 0 0 1 1.06.44l3.122 3.12A1.5 1.5 0 0 1 17 6.622V16.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 16.5v-13z" />
      <path d="M4.5 6A1.5 1.5 0 0 0 3 7.5v10A1.5 1.5 0 0 0 4.5 19h7a1.5 1.5 0 0 0 1.5-1.5v-2a.75.75 0 0 0-1.5 0v2h-7v-10h2a.75.75 0 0 0 0-1.5h-2z" />
    </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-5 h-5"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
);

const XMarkIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
    </svg>
);

const SpeakerWaveIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M12.965 5.055a.75.75 0 0 0-1.06 1.061 4.5 4.5 0 0 1 0 7.768.75.75 0 1 0 1.06 1.061 6 6 0 0 0 0-9.89ZM15.086 2.934a.75.75 0 0 0-1.06 1.061 8.25 8.25 0 0 1 0 12.01.75.75 0 1 0 1.06 1.061 9.75 9.75 0 0 0 0-14.132Z" />
        <path d="M9.25 5.234a.75.75 0 0 0-1.121-.636L4.254 7H2.75A.75.75 0 0 0 2 7.75v4.5c0 .414.336.75.75.75h1.504l3.875 2.402a.75.75 0 0 0 1.121-.636v-9.53Z" />
    </svg>
);

const StopIcon = ({ className }: { className?: string }) => (
     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M5.25 3.75A1.5 1.5 0 0 0 3.75 5.25v9.5A1.5 1.5 0 0 0 5.25 16.25h9.5A1.5 1.5 0 0 0 16.25 14.75v-9.5A1.5 1.5 0 0 0 14.75 3.75h-9.5Z" />
    </svg>
);

const SaveIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
      <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
      <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
    </svg>
);

const LoadIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M9.47 2.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1-1.06 1.06L11 4.81v8.44a.75.75 0 0 1-1.5 0V4.81L6.78 7.53a.75.75 0 0 1-1.06-1.06l4.25-4.25ZM3 14a.75.75 0 0 1 .75-.75h12.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 14Z" clipRule="evenodd" />
    </svg>
);


// Create a custom style for code blocks.
const customCodeStyle = {
    ...vscDarkPlus,
    'pre[class*="language-"]': {
        ...vscDarkPlus['pre[class*="language-"]'],
        background: 'rgba(0, 0, 0, 0.4)',
        borderRadius: 0, // The container will handle rounding
        padding: '1rem',
        margin: 0,
    },
};

const CodeBlock: React.FC<{ language: string; children: React.ReactNode }> = ({ language, children }) => {
    const [isCopied, setIsCopied] = useState(false);
    const textToCopy = String(children).replace(/\n$/, '');

    const handleCopy = () => {
        if (isCopied) return;
        navigator.clipboard.writeText(textToCopy).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    };

    return (
         <div className="my-2 rounded-lg border border-white/10 overflow-hidden">
            <div className="flex justify-between items-center bg-black/40 px-3 py-1.5 text-xs">
                <span className="font-mono text-white/70 capitalize select-none">{language}</span>
                <button
                    onClick={handleCopy}
                    className="p-1 rounded-md text-white/70 flex items-center gap-1.5 hover:bg-white/10 hover:text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    aria-label={isCopied ? 'Copied!' : 'Copy code'}
                    disabled={isCopied}
                >
                    {isCopied ? <CheckIcon className="w-4 h-4 text-emerald-400" /> : <CopyIcon className="w-4 h-4" />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
            </div>
            <div className="overflow-x-auto custom-scrollbar">
                <SyntaxHighlighter
                    style={customCodeStyle as any}
                    language={language}
                    PreTag="div"
                >
                    {textToCopy}
                </SyntaxHighlighter>
            </div>
        </div>
    );
};


// Renders AI assistant messages, parsing full markdown with syntax highlighting.
const FormattedAssistantMessage: React.FC<{ text: string }> = React.memo(({ text }) => {
    return (
        <div className="markdown-content">
            <ReactMarkdown
                children={text}
                remarkPlugins={[remarkGfm]}
                components={{
                    // Make all links open in a new tab for security and better UX
                    a: ({ node, ...props }) => <a target="_blank" rel="noopener noreferrer" {...props} />,
                    
                    code({ node, inline, className, children, ...props }: { node?: any; inline?: boolean; className?: string; children: React.ReactNode; [key: string]: any; }) {
                        const match = /language-(\w+)/.exec(className || '');
                        return !inline && match ? (
                            <CodeBlock language={match[1]}>
                                {children}
                            </CodeBlock>
                        ) : (
                            <code className={className} {...props}>
                                {children}
                            </code>
                        );
                    }
                }}
            />
        </div>
    );
});


const ChatInterface: React.FC<ChatInterfaceProps> = ({
    history,
    onSendMessage,
    isLoading,
    whatIfLTM,
    setWhatIfLTM,
    whatIfSTM,
    setWhatIfSTM,
    followUpContext,
    setFollowUpContext,
    scrollToMessageId,
    onScrollComplete,
    onImageClick,
    onSaveSession,
    onLoadSession,
}) => {
    type ActiveTool = 'none' | 'attach' | 'generate';

    const [message, setMessage] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
    const [activeTool, setActiveTool] = useState<ActiveTool>('none');
    const [isToolsPanelOpen, setToolsPanelOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const loadFileInputRef = useRef<HTMLInputElement>(null);
    const toolsContainerRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const messageBeforeSpeechRef = useRef('');

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);


    // Setup speech recognition
    useEffect(() => {
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognitionAPI) {
            console.warn("Speech Recognition API not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            const transcript = Array.from(event.results)
                .map(result => result[0].transcript)
                .join('');
            
            const baseMessage = messageBeforeSpeechRef.current.trim()
                ? messageBeforeSpeechRef.current.trim() + ' '
                : '';

            setMessage(baseMessage + transcript);

            if (textareaRef.current) {
                textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
            }
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error("Speech recognition error:", event.error);
            setIsListening(false);
        };

        recognitionRef.current = recognition;

        return () => {
            recognitionRef.current?.stop();
        };
    }, []);


    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    };

    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            const scrollHeight = textarea.scrollHeight;
            const computedStyle = getComputedStyle(textarea);
            const maxHeight = parseFloat(computedStyle.maxHeight);
            textarea.style.overflowY = (!isNaN(maxHeight) && scrollHeight > maxHeight) ? 'auto' : 'hidden';
            textarea.style.height = `${scrollHeight}px`;
        }
    }, [message]);

    useEffect(() => {
        scrollToBottom();
    }, [history]);

    useEffect(() => {
        if (!scrollToMessageId) return;

        const element = document.getElementById(scrollToMessageId);
        if (element) {
             let hasCleanedUp = false;
            const cleanup = () => {
                if (hasCleanedUp) return;
                hasCleanedUp = true;
                element.classList.remove('animate-highlight');
                element.removeEventListener('animationend', cleanup);
                onScrollComplete();
            };
            
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.classList.add('animate-highlight');
            element.addEventListener('animationend', cleanup);

            // Fallback timeout
            setTimeout(cleanup, 1600);
        } else {
            onScrollComplete();
        }
    }, [scrollToMessageId, history, onScrollComplete]);
    
    // Cleanup speech synthesis on component unmount
    useEffect(() => {
        return () => {
            if (typeof window.speechSynthesis !== 'undefined') {
                window.speechSynthesis.cancel();
            }
        };
    }, []);
    
    // Close tools panel on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (toolsContainerRef.current && !toolsContainerRef.current.contains(event.target as Node)) {
                setToolsPanelOpen(false);
            }
        };

        if (isToolsPanelOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isToolsPanelOpen]);

    const handleListenClick = () => {
        if (!recognitionRef.current) {
            alert("Sorry, your browser doesn't support speech recognition.");
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
        } else {
            messageBeforeSpeechRef.current = message;
            recognitionRef.current.start();
            setIsListening(true);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (activeTool === 'attach') {
            setActiveTool('none');
        }
    };

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (activeTool === 'generate' && message.trim()) {
            // NOTE: This does not call an image generation API.
            // It sends a message formatted to show the user's intent.
            const generationRequestMessage = `[Image Generation Prompt]: "${message}"`;
            onSendMessage(generationRequestMessage, null);
            setMessage('');
            setActiveTool('none');
            textareaRef.current?.blur();
        } else if (message.trim() || imageFile) {
            onSendMessage(message, imageFile);
            setMessage('');
            handleRemoveImage();
            setActiveTool('none');
            textareaRef.current?.blur();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!isLoading && (message.trim() || imageFile)) {
                formRef.current?.requestSubmit();
            }
        }
    };
    
    const handleCopy = (text: string, id: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    };

    const handleAsk = (message: ChatMessage) => {
        setFollowUpContext({
            messageId: message.id,
            text: message.text,
            image: message.image
        });
        textareaRef.current?.focus();
    };

    const handleListen = (text: string, id: string, role: 'user' | 'assistant') => {
        if (typeof window.speechSynthesis === 'undefined') {
            console.warn("Browser does not support Speech Synthesis API.");
            return;
        }

        // Stop any currently playing audio
        window.speechSynthesis.cancel();

        // If the clicked message was the one playing, we just stop it.
        if (playingAudioId === id) {
            setPlayingAudioId(null);
            return;
        }

        let textToSpeak = text;
        // For AI, strip out code blocks
        if (role === 'assistant') {
            textToSpeak = text.replace(/```[\s\S]*?```/g, '');
        }

        if (!textToSpeak.trim()) return; // Don't speak if there's no text left

        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        
        utterance.onstart = () => {
            setPlayingAudioId(id);
        };

        utterance.onend = () => {
            setPlayingAudioId(null);
        };
        
        utterance.onerror = (e) => {
             setPlayingAudioId(null);
             console.error("Speech synthesis error:", e);
        };

        window.speechSynthesis.speak(utterance);
    };

    const handleToolButtonClick = () => {
        if (activeTool !== 'none' || imageFile) {
            // If a tool is active or an image is attached, cancel/remove it
            setActiveTool('none');
            handleRemoveImage();
            setToolsPanelOpen(false);
        } else {
            // Otherwise, toggle the panel
            setToolsPanelOpen(prev => !prev);
        }
    };

    const handleAttachClick = () => {
        setActiveTool('attach');
        fileInputRef.current?.click();
        setToolsPanelOpen(false);
    };

    const handleGenerateClick = () => {
        setActiveTool('generate');
        textareaRef.current?.focus();
        setToolsPanelOpen(false);
    };

    const handleSaveClick = () => {
        onSaveSession();
    };

    const handleLoadClick = () => {
        loadFileInputRef.current?.click();
    };

    const handleFileLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const content = event.target?.result as string;
                onLoadSession(content);
            };
            reader.readAsText(file);
        }
        // Reset file input value to allow loading the same file again
        if(e.target) e.target.value = '';
    };

    const getPlaceholderText = () => {
        if (isListening) return 'Listening...';
        switch(activeTool) {
            case 'generate':
                return 'Describe an image to generate...';
            case 'attach':
                return imageFile ? 'Add a caption or send...' : 'Select an image...';
            default:
                return isMobile ? 'Type message' : 'Type your message...';
        }
    };
    
    const renderToolIcon = () => {
        if (imageFile) {
            return <XMarkIcon className="w-5 h-5 text-rose-400" />;
        }
        switch (activeTool) {
            case 'generate':
                return <MagicWandIcon className="w-5 h-5 text-fuchsia-400" />;
            case 'attach':
                return <PlusIcon className="w-5 h-5 text-sky-400" />;
            case 'none':
            default:
                return <ToolsIcon className="w-5 h-5" />;
        }
    };


    const PaperPlaneIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
        </svg>
    );
    
    return (
        <Card
            className="flex flex-col h-[75vh] lg:h-[calc(100vh-10rem)] overflow-hidden"
            hoverClassName="hover:bg-white/[.15]"
        >
            <div className="flex-grow p-4 overflow-y-auto custom-scrollbar">
                {history.map((chat) => (
                    <div key={chat.id} id={chat.id} className={`flex items-end gap-2.5 mb-6 animate-fade-in ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {chat.role === 'assistant' && <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-fuchsia-500 flex-shrink-0 self-start"></div>}
                        <div className={`max-w-xl min-w-0 flex flex-col group relative ${
                            chat.role === 'user' ? 'items-end' : 'items-start'
                        }`}>
                            {chat.image && chat.image.dataUrl && (
                                <img 
                                    src={chat.image.dataUrl} 
                                    alt={chat.image.fileName} 
                                    className={`max-w-xs max-h-48 rounded-2xl mb-2 border border-white/20 ${chat.role === 'assistant' ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                                    onClick={() => {
                                        if (chat.role === 'assistant' && chat.image) {
                                            onImageClick(chat.image.dataUrl, chat.image.fileName);
                                        }
                                    }}
                                />
                            )}
                            <div className={`w-full px-4 py-3 rounded-2xl ${
                                chat.role === 'user' 
                                ? 'bg-indigo-500 rounded-br-none' 
                                : 'bg-white/10 backdrop-blur-sm rounded-bl-none'
                            }`}>
                                {chat.role === 'user' ? (
                                    <p className="text-base font-normal text-white whitespace-pre-wrap break-words">{chat.text}</p>
                                ) : (
                                    <FormattedAssistantMessage text={chat.text} />
                                )}
                            </div>
                            
                            {/* Actions Bar */}
                            <div className={`absolute bottom-0 translate-y-full pt-1.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 right-0`}>
                                {chat.role === 'user' && chat.text && (
                                    <>
                                        <button
                                            onClick={() => handleListen(chat.text, chat.id, chat.role)}
                                            title={playingAudioId === chat.id ? "Stop audio" : "Listen"}
                                            className="p-1.5 rounded-md text-white/70 hover:bg-white/10 hover:text-white transition-all active:scale-90"
                                        >
                                            {playingAudioId === chat.id ? <StopIcon className="w-3.5 h-3.5 text-rose-400" /> : <SpeakerWaveIcon className="w-3.5 h-3.5" />}
                                        </button>
                                        <button onClick={() => handleCopy(chat.text, chat.id)} title={copiedId === chat.id ? "Copied!" : "Copy text"} className="p-1.5 rounded-md text-white/70 hover:bg-white/10 hover:text-white transition-all active:scale-90 disabled:cursor-not-allowed">
                                            {copiedId === chat.id ? <CheckIcon className="w-3.5 h-3.5 text-emerald-400" /> : <CopyIcon className="w-3.5 h-3.5" />}
                                        </button>
                                    </>
                                )}
                                {chat.role === 'assistant' && (
                                    <>
                                        <button
                                            onClick={() => handleListen(chat.text, chat.id, chat.role)}
                                            title={playingAudioId === chat.id ? "Stop audio" : "Listen"}
                                            className="p-1.5 rounded-md text-white/70 hover:bg-white/10 hover:text-white transition-all active:scale-90"
                                        >
                                            {playingAudioId === chat.id ? <StopIcon className="w-3.5 h-3.5 text-rose-400" /> : <SpeakerWaveIcon className="w-3.5 h-3.5" />}
                                        </button>
                                        <button onClick={() => handleAsk(chat)} title="Ask a follow-up" className="p-1.5 rounded-md text-white/70 hover:bg-white/10 hover:text-white transition-all active:scale-90">
                                            <span className="text-lg leading-none select-none">↲</span>
                                        </button>
                                        <button onClick={() => handleCopy(chat.text, chat.id)} title={copiedId === chat.id ? "Copied!" : "Copy text"} className="p-1.5 rounded-md text-white/70 hover:bg-white/10 hover:text-white transition-all active:scale-90 disabled:cursor-not-allowed">
                                            {copiedId === chat.id ? <CheckIcon className="w-3.5 h-3.5 text-emerald-400" /> : <CopyIcon className="w-3.5 h-3.5" />}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-center justify-start gap-2.5 mb-4 animate-fade-in">
                        <ThinkingAvatar />
                        <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 border-t border-white/10">
                {followUpContext && (
                    <div className="mx-0 mb-3 p-3 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-xs text-white/80 relative animate-fade-in">
                        <div className="flex justify-between items-start mb-1">
                            <p className="font-bold text-indigo-300">Replying to:</p>
                             <button onClick={() => setFollowUpContext(null)} title="Cancel reply" className="p-1 -mt-1 -mr-1 rounded-full text-white/60 hover:bg-white/10 hover:text-white transition-colors">
                                <XMarkIcon className="w-4 h-4" />
                            </button>
                        </div>
                        {followUpContext.image ? (
                            <div className="flex items-center gap-3">
                                <img src={followUpContext.image.dataUrl} alt={followUpContext.image.fileName} className="h-12 w-12 object-cover rounded-md border border-white/20 flex-shrink-0" />
                                <p className="italic text-white/90">
                                    Editing image. Describe your changes.
                                </p>
                            </div>
                        ) : (
                           <p className="italic line-clamp-2">"{followUpContext.text}"</p>
                        )}
                    </div>
                )}
                {imagePreview && (
                    <div className="relative inline-block mb-2">
                        <img src={imagePreview} alt="Preview" className="h-20 w-20 object-cover rounded-lg border border-white/20" />
                        <button
                            onClick={handleRemoveImage}
                            className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full text-white bg-rose-500/50 backdrop-blur-sm border border-white/20 hover:bg-rose-500/70 transition-colors"
                            aria-label="Remove image"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4"><path d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8 9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06 8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8 6.94 5.28 4.22Z" /></svg>
                        </button>
                    </div>
                )}
                <div id="what-if-toggles" className="flex justify-center items-center gap-3 mb-3">
                    <div className="flex items-center gap-4">
                        <Switch label="Use LTM" enabled={whatIfLTM} onChange={setWhatIfLTM} />
                        <Switch label="Use STM" enabled={whatIfSTM} onChange={setWhatIfSTM} />
                    </div>
                    <div className="h-6 w-px bg-white/20 mx-2"></div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleSaveClick}
                            title="Save Session"
                            className="p-2 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-all active:scale-90"
                        >
                            <SaveIcon className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleLoadClick}
                            title="Load Session"
                            className="p-2 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-all active:scale-90"
                        >
                            <LoadIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <form ref={formRef} onSubmit={handleSend} className="flex items-end gap-3">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        accept="image/*"
                        className="hidden"
                    />
                     <input
                        type="file"
                        ref={loadFileInputRef}
                        onChange={handleFileLoad}
                        accept="application/json,.json"
                        className="hidden"
                    />
                    <div className="relative flex-grow">
                        <textarea
                            ref={textareaRef}
                            rows={1}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={getPlaceholderText()}
                            className="w-full bg-white/10 border border-white/20 rounded-lg pl-4 pr-24 py-2.5 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all resize-none max-h-36 custom-scrollbar"
                            disabled={isLoading || isListening}
                        />
                         <div className="absolute right-3 bottom-1.5 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleListenClick}
                                disabled={isLoading}
                                className={`p-1.5 rounded-full text-white/70 bg-white/10 border border-white/20 hover:bg-white/20 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-90 ${isListening ? 'border-sky-400 text-sky-400' : ''}`}
                                aria-label={isListening ? "Stop listening" : "Start listening"}
                            >
                                {isListening ? <AudioVisualizerIcon /> : <MicrophoneIcon className="w-5 h-5"/>}
                            </button>
                             <div ref={toolsContainerRef} className="relative">
                                 <button
                                    type="button"
                                    onClick={handleToolButtonClick}
                                    disabled={isLoading}
                                    className="p-1.5 rounded-full text-white/70 bg-white/10 border border-white/20 hover:bg-white/20 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-90"
                                    aria-label="Open tools"
                                >
                                    {renderToolIcon()}
                                </button>
                                {isToolsPanelOpen && (
                                     <div
                                        className="absolute bottom-full right-0 mb-2 w-48 p-2 rounded-xl border border-white/20 bg-black/40 backdrop-blur-lg shadow-2xl space-y-1 animate-fade-in"
                                    >
                                        <button 
                                            onClick={handleGenerateClick} 
                                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left text-white/90 hover:bg-white/10 rounded-lg transition-colors"
                                        >
                                            <MagicWandIcon className="w-5 h-5 text-fuchsia-400" />
                                            <span>Generate image</span>
                                        </button>
                                        <button 
                                            onClick={handleAttachClick} 
                                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left text-white/90 hover:bg-white/10 rounded-lg transition-colors"
                                        >
                                            <PlusIcon className="w-5 h-5 text-sky-400" />
                                            <span>Add photo</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <button 
                        type="submit"
                        disabled={isLoading || (!message.trim() && !imageFile)}
                        className="p-2.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                    >
                        <PaperPlaneIcon />
                    </button>
                </form>
            </div>
        </Card>
    );
};

export default ChatInterface;
