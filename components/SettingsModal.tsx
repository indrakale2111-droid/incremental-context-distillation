
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AVAILABLE_MODELS, ModelDefinition } from '../constants';
import Switch from './Switch';

const ImageUploadConfirmationModal: React.FC<{
    imageDataUrl: string;
    onConfirm: () => void;
    onCancel: () => void;
}> = ({ imageDataUrl, onConfirm, onCancel }) => {
    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-fade-in"
            onClick={onCancel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="image-confirmation-title"
        >
            <div
                className="w-full max-w-lg rounded-2xl border border-white/20 bg-slate-900/80 backdrop-blur-xl shadow-2xl text-white"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 text-center">
                    <h3 id="image-confirmation-title" className="text-xl font-bold mb-2">Confirm Background Image</h3>
                    <p className="text-sm text-white/70 mb-4">
                        For best results, use a widescreen image (16:9). Your image will be centered and scaled to fill the background. Advanced cropping is not yet supported.
                    </p>
                    <img src={imageDataUrl} alt="Preview" className="w-full h-48 object-cover rounded-lg border border-white/20 mb-6" />
                    <div className="flex justify-center gap-4">
                        <button onClick={onCancel} className="px-6 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">Cancel</button>
                        <button onClick={onConfirm} className="px-6 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 transition-colors">Use Image</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

interface SettingsModalProps {
    onClose: () => void;
    currentTheme: string;
    onThemeChange: (theme: string) => void;
    onCustomImageUpload: (dataUrl: string) => void;
    userApiKey: string | null;
    onApiKeyChange: (key: string | null) => void;
    openRouterApiKey: string | null;
    onOpenRouterApiKeyChange: (key: string | null) => void;
    chatModel: string;
    onChatModelChange: (model: string) => void;
    summarizationModel: string;
    onSummarizationModelChange: (model: string) => void;
    calibrationMethod: 'accurate' | 'estimate';
    onCalibrationMethodChange: (method: 'accurate' | 'estimate') => void;
    isMemoryPanelCollapsed: boolean;
    onMemoryPanelCollapseChange: (collapsed: boolean) => void;
    isLogPanelCollapsed: boolean;
    onLogPanelCollapseChange: (collapsed: boolean) => void;
    customModels: ModelDefinition[];
    onAddCustomModel: (modelId: string) => void;
    onRemoveCustomModel: (modelId: string) => void;
    forcedActiveTab?: 'theme' | 'api' | 'model' | 'appearance';
    onRestartTour?: () => void;
}

const ThemeIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M3 3.5A1.5 1.5 0 0 1 4.5 2h5.25a1.5 1.5 0 0 1 1.06.44l5.25 5.25a1.5 1.5 0 0 1 0 2.12l-5.25 5.25a1.5 1.5 0 0 1-2.12 0L3.44 9.81a1.5 1.5 0 0 1-.44-1.06V4.5A1.5 1.5 0 0 1 3 3.5ZM5.5 6a.5.5 0 0 0 0 1h.008a.5.5 0 0 0 0-1H5.5Z" />
    </svg>
);

const ApiIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M10 2.5c-4.142 0-7.5 3.358-7.5 7.5s3.358 7.5 7.5 7.5 7.5-3.358 7.5-7.5-3.358-7.5-7.5-7.5ZM8.5 6a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM6.5 9A1.5 1.5 0 0 0 5 10.5v2A1.5 1.5 0 0 0 6.5 14h7a1.5 1.5 0 0 0 1.5-1.5v-2A1.5 1.5 0 0 0 13.5 9h-7Z" clipRule="evenodd" />
    </svg>
);

const CpuChipIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M1,5.5a1.5,1.5,0,0,1,1.5-1.5h1.75a.75.75,0,0,0,0-1.5H2.5A2.999,2.999,0,0,0,1,5.5v1.75a.75.75,0,0,0,1.5,0V5.5Zm17,0v1.75a.75.75,0,0,0,1.5,0V5.5A2.999,2.999,0,0,0,15.25,1H13.5a.75.75,0,0,0,0,1.5h1.75a1.5,1.5,0,0,1,1.5,1.5v1.75a.75.75,0,0,0,1.5,0V5.5ZM2.5,13.5H1.75a.75.75,0,0,0,0,1.5h.75A2.999,2.999,0,0,0,5.5,19h1.75a.75.75,0,0,0,0-1.5H5.5a1.5,1.5,0,0,1-1.5-1.5V13.5a.75.75,0,0,0-1.5,0v.75ZM19,13.5a.75.75,0,0,0-1.5,0v.75a1.5,1.5,0,0,1-1.5,1.5H14.25a.75.75,0,0,0,0,1.5h1.75A2.999,2.999,0,0,0,19,13.5V11.75a.75.75,0,0,0-1.5,0v1.75Z" clipRule="evenodd" />
        <path d="M4.5,4.5a1.5,1.5,0,0,0-1.5,1.5v7.5a1.5,1.5,0,0,0,1.5,1.5h10a1.5,1.5,0,0,0,1.5-1.5V6a1.5,1.5,0,0,0-1.5-1.5h-10Zm9.5,8.5h-9a.5.5,0,0,1-.5-.5V6A.5.5,0,0,1,5,5.5h9a.5.5,0,0,1,.5.5v7A.5.5,0,0,1,14,13Z" />
        <path d="M7.5,7.5a1,1,0,0,0-1,1v2.5a1,1,0,0,0,1,1h4a1,1,0,0,0,1-1V8.5a1,1,0,0,0-1-1h-4Zm3,3h-2v-1.5h2V10.5Z" />
    </svg>
);

const ViewColumnsIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M2 3.5A1.5 1.5 0 0 1 3.5 2h13A1.5 1.5 0 0 1 18 3.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 16.5v-13Zm1.5-.5a.5.5 0 0 0-.5.5v13c0 .276.224.5.5.5h4.5v-14h-4.5ZM9.5 17V3h7a.5.5 0 0 1 .5.5v13a.5.5 0 0 1-.5.5h-7Z" clipRule="evenodd" />
    </svg>
);

const MagnifyingGlassIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
    </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
    </svg>
);

const XMarkIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
    </svg>
);

const CursorArrowRaysIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M10 3a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 3ZM5.204 4.454a.75.75 0 0 1 1.06 0l1.061 1.06a.75.75 0 0 1-1.06 1.06L5.204 5.514a.75.75 0 0 1 0-1.06ZM2.75 9.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Zm12.292-4.796a.75.75 0 0 1 0 1.06l-1.06 1.061a.75.75 0 1 1-1.06-1.06l1.06-1.06a.75.75 0 0 1 1.06 0ZM10 15.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 1.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM16.5 9.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Zm-4.256 5.296a.75.75 0 0 1 0 1.06l-1.061 1.06a.75.75 0 1 1-1.06-1.06l1.06-1.06a.75.75 0 0 1 1.06 0Zm-5.582.001a.75.75 0 0 1 1.06 0l1.06 1.061a.75.75 0 0 1-1.06 1.06l-1.06-1.06a.75.75 0 0 1 0-1.06ZM10 17a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 17Z" clipRule="evenodd" />
    </svg>
);

type Category = 'All' | 'Custom' | 'Gemini' | 'Alibaba' | 'Meta' | 'DeepSeek' | 'Nvidia' | 'OpenAI' | 'Others';

const getModelCategory = (model: ModelDefinition): Category => {
    if (model.isCustom) return 'Custom';
    if (model.provider === 'google') return 'Gemini';
    const id = model.id;
    if (id.startsWith('alibaba/') || id.startsWith('qwen/')) return 'Alibaba';
    if (id.startsWith('meta-llama/')) return 'Meta';
    if (id.startsWith('deepseek/')) return 'DeepSeek';
    if (id.startsWith('nvidia/')) return 'Nvidia';
    if (id.startsWith('openai/')) return 'OpenAI';
    return 'Others';
};

interface CustomModelSelectProps {
    id: string;
    label: string;
    description: string;
    value: string;
    onChange: (value: string) => void;
    availableModels: ModelDefinition[];
    openRouterApiKey: string | null;
}

const CustomModelSelect: React.FC<CustomModelSelectProps> = ({ id, label, description, value, onChange, availableModels, openRouterApiKey }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState<Category>('All');
    const wrapperRef = useRef<HTMLDivElement>(null);

    const categories: Category[] = ['All', 'Custom', 'Gemini', 'Alibaba', 'Meta', 'DeepSeek', 'Nvidia', 'OpenAI', 'Others'];
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredModels = useMemo(() => {
        let models = availableModels;

        if (activeCategory !== 'All') {
            models = models.filter(m => getModelCategory(m) === activeCategory);
        }

        if (searchTerm) {
            models = models.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        return models;
    }, [activeCategory, searchTerm, availableModels]);
    
    const googleModels = filteredModels.filter(m => m.provider === 'google' && !m.isCustom);
    const openRouterModels = filteredModels.filter(m => m.provider === 'openrouter' && !m.isCustom);
    const customOpenRouterModels = filteredModels.filter(m => m.isCustom);
    const selectedModel = availableModels.find(m => m.id === value);

    const handleSelect = (modelId: string) => {
        onChange(modelId);
        setIsOpen(false);
        setSearchTerm('');
        setActiveCategory('All');
    };

    const getPillStyle = (cat: Category) => {
        const base = 'px-2.5 py-1 text-xs font-medium rounded-full cursor-pointer transition-all border active:scale-95';
        const isActive = activeCategory === cat;
        if (!isActive) {
            return `${base} bg-transparent border-white/20 text-white/60 hover:bg-white/10 hover:text-white`;
        }
        return `${base} bg-indigo-500/30 border-indigo-500/50 text-indigo-300`;
    };

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-white/90 mb-2">{label}</label>
            <p className="text-xs text-white/60 mb-2">{description}</p>
            <div className="relative" ref={wrapperRef}>
                <button
                    id={id}
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-left text-white/90 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all font-mono flex justify-between items-center"
                >
                    <span className="truncate">{selectedModel?.name || 'Select a model'}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-5 h-5 text-white/70 transition-transform ${isOpen ? 'rotate-180' : ''}`}><path fillRule="evenodd" d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.24a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.12 1.004l-3.25 3.5a.75.75 0 01-1.12 0l-3.25-3.5a.75.75 0 01.04-1.06z" clipRule="evenodd" /></svg>
                </button>
                {isOpen && (
                    <div className="absolute z-10 mt-2 w-full max-h-80 flex flex-col rounded-lg border border-white/20 bg-slate-900/95 backdrop-blur-2xl shadow-2xl animate-fade-in">
                        <div className="p-2 border-b border-white/10 relative">
                            <MagnifyingGlassIcon className="w-4 h-4 absolute top-1/2 left-5 -translate-y-1/2 text-white/50 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Search models..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-white/10 border border-white/20 rounded-md pl-9 pr-3 py-1.5 text-sm text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                        </div>
                        <div className="p-2 border-b border-white/10 flex flex-wrap gap-1.5">
                            {categories.map(cat => (
                                <button key={cat} onClick={() => setActiveCategory(cat)} className={getPillStyle(cat)}>{cat}</button>
                            ))}
                        </div>
                        <ul className="flex-grow overflow-y-auto custom-scrollbar p-1">
                            {customOpenRouterModels.length > 0 && (
                                <>
                                    <li className="px-3 py-1 text-xs text-white/50 uppercase font-semibold sticky top-0 bg-slate-900/95 backdrop-blur-sm z-10">OpenRouter (Custom)</li>
                                    {customOpenRouterModels.map(model => {
                                        const isModelDisabled = !openRouterApiKey;
                                        return (
                                            <li key={model.id}>
                                                <button
                                                    onClick={() => handleSelect(model.id)}
                                                    disabled={isModelDisabled}
                                                    title={isModelDisabled ? "Requires your OpenRouter API key" : ""}
                                                    className={`w-full text-left flex items-center justify-between gap-2 text-sm font-mono p-2 rounded-md text-white/80 transition-colors ${
                                                        isModelDisabled
                                                            ? 'opacity-50 cursor-not-allowed'
                                                            : 'hover:bg-white/10 hover:text-white'
                                                    }`}
                                                >
                                                    <span className="truncate">{model.name}</span>
                                                    {value === model.id && <CheckIcon className="w-4 h-4 text-indigo-400 flex-shrink-0" />}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </>
                            )}
                            {googleModels.length > 0 && (
                                <>
                                    <li className="px-3 py-1 text-xs text-white/50 uppercase font-semibold sticky top-0 bg-slate-900/95 backdrop-blur-sm z-10">Google AI</li>
                                    {googleModels.map(model => (
                                        <li key={model.id}>
                                            <button onClick={() => handleSelect(model.id)} className="w-full text-left flex items-center justify-between gap-2 text-sm font-mono p-2 rounded-md text-white/80 hover:bg-white/10 hover:text-white transition-colors">
                                                <span className="truncate">{model.name}</span>
                                                {value === model.id && <CheckIcon className="w-4 h-4 text-indigo-400 flex-shrink-0" />}
                                            </button>
                                        </li>
                                    ))}
                                </>
                            )}
                             {openRouterModels.length > 0 && (
                                <>
                                    <li className="px-3 py-1 text-xs text-white/50 uppercase font-semibold sticky top-0 bg-slate-900/95 backdrop-blur-sm z-10">OpenRouter</li>
                                    {openRouterModels.map(model => (
                                        <li key={model.id}>
                                            <button onClick={() => handleSelect(model.id)} className="w-full text-left flex items-center justify-between gap-2 text-sm font-mono p-2 rounded-md text-white/80 hover:bg-white/10 hover:text-white transition-colors">
                                                <span className="truncate">{model.name}</span>
                                                {value === model.id && <CheckIcon className="w-4 h-4 text-indigo-400 flex-shrink-0" />}
                                            </button>
                                        </li>
                                    ))}
                                </>
                            )}
                            {filteredModels.length === 0 && (
                                <li className="p-4 text-center text-sm text-white/60 italic">No models found.</li>
                            )}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    )
};


const SettingsModal: React.FC<SettingsModalProps> = ({ 
    onClose, 
    currentTheme, 
    onThemeChange, 
    onCustomImageUpload, 
    userApiKey, 
    onApiKeyChange,
    openRouterApiKey,
    onOpenRouterApiKeyChange,
    chatModel,
    onChatModelChange,
    summarizationModel,
    onSummarizationModelChange,
    calibrationMethod,
    onCalibrationMethodChange,
    isMemoryPanelCollapsed,
    onMemoryPanelCollapseChange,
    isLogPanelCollapsed,
    onLogPanelCollapseChange,
    customModels,
    onAddCustomModel,
    onRemoveCustomModel,
    forcedActiveTab,
    onRestartTour
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [imageToConfirm, setImageToConfirm] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'theme' | 'api' | 'model' | 'appearance'>('theme');
    const [googleApiKeyInput, setGoogleApiKeyInput] = useState(userApiKey || '');
    const [openRouterApiKeyInput, setOpenRouterApiKeyInput] = useState(openRouterApiKey || '');
    const [customModelInput, setCustomModelInput] = useState('');

    const allModels = useMemo(() => [...AVAILABLE_MODELS, ...customModels], [customModels]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !imageToConfirm) {
                onClose();
            }
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose, imageToConfirm]);
    
    // Effect to handle programmatic tab switching from the tour
    useEffect(() => {
        if (forcedActiveTab) {
            setActiveTab(forcedActiveTab);
        }
    }, [forcedActiveTab]);
    
    useEffect(() => {
        setGoogleApiKeyInput(userApiKey || '');
    }, [userApiKey]);

    useEffect(() => {
        setOpenRouterApiKeyInput(openRouterApiKey || '');
    }, [openRouterApiKey]);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setImageToConfirm(event.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
        e.target.value = '';
    };
    
    const handleConfirmUpload = () => {
        if (imageToConfirm) {
            onCustomImageUpload(imageToConfirm);
            onThemeChange('custom');
            setImageToConfirm(null);
            onClose();
        }
    };

    const handleSaveApiKeys = () => {
        onApiKeyChange(googleApiKeyInput);
        onOpenRouterApiKeyChange(openRouterApiKeyInput);
        onClose();
    };

    const handleAddCustomModel = () => {
        if (customModelInput.trim()) {
            onAddCustomModel(customModelInput.trim());
            setCustomModelInput('');
        }
    };

    const themes = [
        { id: 'default', name: 'Default' },
        { id: 'aura', name: 'Aura' },
        { id: 'black-hole', name: 'Black Hole' },
        { id: 'prism', name: 'Prism' },
        { id: 'milkyway', name: 'Milky Way' },
        { id: 'matrix', name: 'Matrix' },
    ];

    const ThemePreview: React.FC<{ themeId: string }> = ({ themeId }) => {
        switch(themeId) {
            case 'aura': return (
                <div className="w-full h-full bg-[#02040a] relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2/3 bg-gradient-to-b from-emerald-400/30 via-cyan-400/20 to-transparent blur-xl"></div>
                    <div className="absolute bottom-0 left-0 w-full h-2/3 bg-gradient-to-t from-fuchsia-500/20 to-transparent blur-xl"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/4 h-full bg-white/10 blur-lg"></div>
                </div>
            );
            case 'black-hole': return (
                <div className="w-full h-full bg-black relative overflow-hidden flex items-center justify-center">
                    <div className="w-full h-2/3 scale-y-50 rounded-[50%]" style={{
                        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 35%, rgba(255,165,0,0.5) 45%, rgba(255,100,0,0.6) 50%, rgba(255,200,0,0.5) 60%, rgba(135,206,235,0.4) 70%, rgba(0,0,0,0) 80%)'
                    }}></div>
                    <div className="w-1/4 h-1/4 bg-black rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-orange-400/50"></div>
                </div>
            );
            case 'prism': return (
                <div className="w-full h-full bg-[#02040a] relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(70,140,255,0.3)_0%,_transparent_50%)]"></div>
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(255,255,255,0.2)_0%,_transparent_40%)]"></div>
                    <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 bg-white/5 blur-xl skew-x-12"></div>
                </div>
            );
            case 'milkyway': return (
                <div className="w-full h-full bg-[#04060f] relative overflow-hidden">
                    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(139, 92, 246, 0.3), transparent 40%), radial-gradient(circle at 80% 70%, rgba(59, 130, 246, 0.25), transparent 40%)' }}></div>
                    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(1px 1px at 30% 40%, white, transparent), radial-gradient(1px 1px at 70% 80%, white, transparent), radial-gradient(1px 1px at 50% 10%, white, transparent)'}}></div>
                    <div className="absolute top-1/2 left-1/2 w-2/3 h-1/4 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50 blur-sm rotate-[-20deg]"></div>
                </div>
            );
            case 'matrix': return (
                <div className="w-full h-full bg-black relative overflow-hidden font-mono text-xs text-green-500/80 leading-tight flex flex-col justify-between p-1">
                    {'0110アイウ0101ナニ1101'.split('').map((char, i) => (
                        <div key={i} style={{ 
                            marginLeft: `${(i * 13) % 80}%`, 
                            opacity: 0.2 + Math.random() * 0.7,
                            color: Math.random() > 0.3 ? '#0f0' : '#3f3',
                        }}>{char}</div>
                    ))}
                </div>
            );
            case 'default':
            default:
                return (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-indigo-900 to-black relative overflow-hidden">
                        <div className="absolute -top-[25%] -left-[25%] w-1/2 h-1/2 rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-500 opacity-40 blur-lg"></div>
                        <div className="absolute -bottom-[25%] -right-[25%] w-2/3 h-2/3 rounded-full bg-gradient-to-br from-purple-500 to-emerald-500 opacity-40 blur-lg"></div>
                        <div className="absolute -top-[25%] -right-[25%] w-1/2 h-1/2 rounded-full bg-gradient-to-br from-sky-500 to-blue-700 opacity-40 blur-lg"></div>
                        <div className="absolute -bottom-[25%] -left-[25%] w-1/2 h-1/2 rounded-full bg-gradient-to-br from-amber-500 to-rose-500 opacity-40 blur-lg"></div>
                    </div>
                );
        }
    };

    const NavButton: React.FC<{
        isActive: boolean;
        onClick: () => void;
        icon: React.ReactNode;
        label: string;
    }> = ({ isActive, onClick, icon, label }) => {
        return (
            <button
                onClick={onClick}
                className={`w-full flex items-center gap-3 text-left px-2 py-2 text-sm rounded-lg transition-colors ${
                    isActive ? 'bg-indigo-500/30 text-white font-semibold' : 'text-white/80 hover:bg-white/10'
                }`}
            >
                {icon}
                <span>{label}</span>
            </button>
        );
    };

    const getTabPillStyle = (isActive: boolean) => {
        const baseStyle = 'flex-grow px-3 py-1.5 text-sm font-medium rounded-lg cursor-pointer transition-all active:scale-95 text-center';
        if (!isActive) {
            return `${baseStyle} bg-transparent text-white/60 hover:bg-white/10 hover:text-white`;
        }
        return `${baseStyle} bg-indigo-500/30 text-indigo-300`;
    };

    return (
        <>
            <div
                className="fixed inset-0 z-40 animate-fade-in"
                aria-labelledby="settings-modal-title"
                id="settings-modal"
                role="dialog"
                aria-modal="true"
            >
                <div
                    className="absolute inset-0 bg-black/50 backdrop-blur-md"
                    onClick={onClose}
                    aria-hidden="true"
                />
                <div className="relative z-50 flex items-center justify-center min-h-screen p-4 md:p-6">
                    <div
                        className="w-full max-w-4xl h-[80vh] md:h-[70vh] flex flex-col md:flex-row rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl text-white overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Sidebar Navigation for Desktop (md and up) */}
                        <div className="flex-shrink-0 bg-white/5 w-1/4 border-r border-white/10 p-4 hidden md:block">
                            <h3 className="font-bold text-lg mb-4 px-2">Settings</h3>
                            <ul className="space-y-1">
                                <li>
                                    <NavButton isActive={activeTab === 'theme'} onClick={() => setActiveTab('theme')} icon={<ThemeIcon />} label="Theme" />
                                </li>
                                 <li>
                                    <NavButton isActive={activeTab === 'appearance'} onClick={() => setActiveTab('appearance')} icon={<ViewColumnsIcon />} label="Appearance" />
                                </li>
                                <li>
                                    <NavButton isActive={activeTab === 'api'} onClick={() => setActiveTab('api')} icon={<ApiIcon />} label="API" />
                                </li>
                                <li>
                                    <NavButton isActive={activeTab === 'model'} onClick={() => setActiveTab('model')} icon={<CpuChipIcon />} label="Model" />
                                </li>
                            </ul>
                        </div>


                        {/* Right Content Area */}
                        <div className="flex-grow md:w-3/4 flex flex-col overflow-hidden">
                             <div className="flex justify-between items-center p-4 md:p-6 md:pb-0 flex-shrink-0">
                                <h2 id="settings-modal-title" className="font-semibold text-xl capitalize">
                                    {activeTab}
                                </h2>
                                <button
                                    onClick={onClose}
                                    className="p-2 -mr-2 rounded-lg hover:bg-white/10 transition-colors"
                                    aria-label="Close settings"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                             {/* Top Bar Navigation for Mobile (sm and down) */}
                            <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2 md:hidden">
                                <button onClick={() => setActiveTab('theme')} className={getTabPillStyle(activeTab === 'theme')}>Theme</button>
                                <button onClick={() => setActiveTab('appearance')} className={getTabPillStyle(activeTab === 'appearance')}>Appearance</button>
                                <button onClick={() => setActiveTab('api')} className={getTabPillStyle(activeTab === 'api')}>API</button>
                                <button onClick={() => setActiveTab('model')} className={getTabPillStyle(activeTab === 'model')}>Model</button>
                            </div>

                            <div className="p-4 md:p-6 flex-grow overflow-y-auto custom-scrollbar">
                                {activeTab === 'theme' && (
                                    <>
                                        <p className="text-sm text-white/70 mb-4">Choose a pre-defined theme or upload your own background image.</p>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {themes.map(theme => (
                                                <div key={theme.id} className="text-center">
                                                    <button 
                                                        onClick={() => { onThemeChange(theme.id); onClose(); }}
                                                        className={`w-full aspect-video rounded-lg border-2 overflow-hidden relative transition-all ${currentTheme === theme.id ? 'border-indigo-400 ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900' : 'border-white/20 hover:border-white/50'}`}
                                                        aria-label={`Select ${theme.name} theme`}
                                                    >
                                                        <ThemePreview themeId={theme.id} />
                                                    </button>
                                                    <span className="mt-2 block text-sm font-medium">{theme.name}</span>
                                                </div>
                                            ))}
                                            <div className="text-center">
                                                <button
                                                    onClick={handleUploadClick}
                                                    className="w-full aspect-video rounded-lg border-2 border-dashed border-white/30 hover:border-white/60 hover:bg-white/10 flex flex-col items-center justify-center transition-all"
                                                    aria-label="Upload custom background image"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white/50 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
                                                    <span className="text-white/60 text-sm">Upload</span>
                                                </button>
                                                <span className="mt-2 block text-sm font-medium">Custom</span>
                                            </div>
                                        </div>
                                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                                    </>
                                )}
                                {activeTab === 'appearance' && (
                                    <div className="space-y-6">
                                        <div>
                                            <p className="text-sm text-white/70 mb-4">Customize the layout of the main interface.</p>
                                            <div className="p-4 rounded-lg bg-white/5 space-y-4">
                                                <Switch 
                                                    label="Collapse Memory State Panel" 
                                                    enabled={isMemoryPanelCollapsed} 
                                                    onChange={onMemoryPanelCollapseChange} 
                                                />
                                                <Switch 
                                                    label="Collapse System Log Panel" 
                                                    enabled={isLogPanelCollapsed} 
                                                    onChange={onLogPanelCollapseChange} 
                                                />
                                            </div>
                                        </div>

                                        {onRestartTour && (
                                            <div>
                                                <h4 className="text-sm font-medium text-white/90 mb-2">Onboarding</h4>
                                                <div className="p-4 rounded-lg bg-white/5">
                                                    <p className="text-xs text-white/60 mb-3">Missed something? Restart the guided interactive tour to learn about the features again.</p>
                                                    <button 
                                                        onClick={onRestartTour}
                                                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 text-sm transition-colors border border-indigo-500/30"
                                                    >
                                                        <CursorArrowRaysIcon className="w-4 h-4" />
                                                        Restart Onboarding Tour
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeTab === 'api' && (
                                    <div id="api-key-section" className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-medium text-white/90 mb-2">Token Count Calibration</label>
                                            <p className="text-xs text-white/60 mb-3">
                                                Choose how the app calculates the base prompt's token size. 'Accurate' makes a small API call on load to get the exact token count, improving cost estimates. 'Estimate' uses a fixed value to save the cost of this initial call. Only applies to Google models.
                                            </p>
                                            <div className="flex gap-2 rounded-lg bg-white/5 p-1">
                                                <button
                                                    onClick={() => onCalibrationMethodChange('estimate')}
                                                    className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                                        calibrationMethod === 'estimate'
                                                            ? 'bg-indigo-500/50 text-white'
                                                            : 'text-white/70 hover:bg-white/10'
                                                    }`}
                                                >
                                                    Estimate (Saves Cost)
                                                </button>
                                                <button
                                                    onClick={() => onCalibrationMethodChange('accurate')}
                                                    className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                                        calibrationMethod === 'accurate'
                                                            ? 'bg-indigo-500/50 text-white'
                                                            : 'text-white/70 hover:bg-white/10'
                                                    }`}
                                                >
                                                    Accurate (Uses API)
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-4 pt-4 border-t border-white/10">
                                            <p className="text-sm text-white/70">
                                                You can provide your own API keys. If a field is empty, the demo's default key for that provider will be used. Your keys are saved locally in your browser and are not sent anywhere else.
                                            </p>
                                            <div>
                                                <label htmlFor="google-api-key-input" className="block text-sm font-medium text-white/90 mb-2">Google AI API Key</label>
                                                <input
                                                    id="google-api-key-input"
                                                    type="password"
                                                    value={googleApiKeyInput}
                                                    onChange={(e) => setGoogleApiKeyInput(e.target.value)}
                                                    placeholder="Enter your Google AI key"
                                                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all"
                                                />
                                            </div>
                                             <div>
                                                <label htmlFor="openrouter-api-key-input" className="block text-sm font-medium text-white/90 mb-2">OpenRouter API Key</label>
                                                <input
                                                    id="openrouter-api-key-input"
                                                    type="password"
                                                    value={openRouterApiKeyInput}
                                                    onChange={(e) => setOpenRouterApiKeyInput(e.target.value)}
                                                    placeholder="Enter your OpenRouter key"
                                                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all"
                                                />
                                            </div>
                                            <div className="flex justify-end gap-3 pt-2">
                                                <button onClick={handleSaveApiKeys} className="px-4 py-2 rounded-lg text-sm bg-indigo-500 hover:bg-indigo-600 transition-colors">Save and Close</button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {activeTab === 'model' && (
                                    <div id="model-section" className="space-y-6">
                                        <div>
                                            <p className="text-sm text-white/70">
                                                Choose which models power the conversation and memory distillation. Different models have varying capabilities, costs, and response times. You can optimize for performance or cost by selecting different models for each task.
                                            </p>
                                        </div>
                                        
                                        <div className="space-y-4">
                                            <CustomModelSelect
                                                id="chat-model-select"
                                                label="Chat Model"
                                                description="The primary model for responding to your messages. Best for creative, complex, or multi-modal tasks."
                                                value={chatModel}
                                                onChange={onChatModelChange}
                                                availableModels={allModels}
                                                openRouterApiKey={openRouterApiKey}
                                            />

                                            <CustomModelSelect
                                                id="summary-model-select"
                                                label="Summarization Model"
                                                description="The model used for background memory distillation (STM) and compression (LTM). A faster, cheaper model is often suitable."
                                                value={summarizationModel}
                                                onChange={onSummarizationModelChange}
                                                availableModels={allModels}
                                                openRouterApiKey={openRouterApiKey}
                                            />
                                        </div>
                                        <div className="pt-6 border-t border-white/10">
                                            <h4 className="text-md font-semibold text-white/90 mb-2">Custom OpenRouter Models</h4>
                                            { !openRouterApiKey ? (
                                                <div className="p-3 text-center rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
                                                    Please add your OpenRouter API key in the 'API' tab to enable custom models.
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    <p className="text-xs text-white/60">
                                                        Add any model from OpenRouter by providing its ID (e.g., "anthropic/claude-3-haiku"). It will then appear in the selection lists above.
                                                    </p>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            value={customModelInput}
                                                            onChange={(e) => setCustomModelInput(e.target.value)}
                                                            placeholder="vendor/model-name"
                                                            className="flex-grow bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                                                        />
                                                        <button
                                                            onClick={handleAddCustomModel}
                                                            disabled={!customModelInput.trim()}
                                                            className="px-4 py-1.5 rounded-lg text-sm bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                        >
                                                            Add
                                                        </button>
                                                    </div>
                                                    {customModels.length > 0 && (
                                                        <div className="space-y-2">
                                                            <p className="text-xs font-semibold text-white/70">Your Custom Models:</p>
                                                            <ul className="max-h-24 overflow-y-auto custom-scrollbar pr-2 -mr-2 space-y-1">
                                                                {customModels.map(model => (
                                                                    <li key={model.id} className="flex justify-between items-center p-2 rounded-md hover:bg-white/5">
                                                                        <span className="font-mono text-xs">{model.name}</span>
                                                                        <button
                                                                            onClick={() => onRemoveCustomModel(model.id)}
                                                                            className="p-1 text-rose-400/70 hover:text-rose-400 hover:bg-rose-500/10 rounded-full"
                                                                            aria-label={`Remove ${model.name}`}
                                                                        >
                                                                            <XMarkIcon className="w-4 h-4" />
                                                                        </button>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {imageToConfirm && (
                <ImageUploadConfirmationModal 
                    imageDataUrl={imageToConfirm}
                    onConfirm={handleConfirmUpload}
                    onCancel={() => setImageToConfirm(null)}
                />
            )}
        </>
    );
};

export default SettingsModal;
