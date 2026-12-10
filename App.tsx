
import React, { useMemo, useState, useEffect } from 'react';
import { useMemoryManager } from './hooks/useMemoryManager';
import ChatInterface from './components/ChatInterface';
import MemoryView from './components/MemoryView';
import LogView from './components/LogView';
import TokenUsageView from './components/TokenUsageView';
import DetailedInsightsModal from './components/DetailedInsightsModal';
import AuroraBackground from './components/AuroraBackground';
import LogModal from './components/LogModal';
import MemoryModal from './components/MemoryModal';
import ImagePreviewModal from './components/ImagePreviewModal';
import InfoModal from './components/InfoModal';
import SettingsModal from './components/SettingsModal';
import AuraThemeBackground from './components/AuraThemeBackground';
import BlackHoleThemeBackground from './components/BlackHoleThemeBackground';
import PrismBackground from './components/PrismBackground';
import GalaxyBackground from './components/GalaxyBackground';
import MatrixBackground from './components/MatrixBackground';
import OnboardingScreen from './components/OnboardingScreen';
import Card from './components/Card';
import { useTour } from './hooks/useTour';

const InfoIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
      <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a1 1 0 0 0 0 2v3a1 1 0 0 0 1 1h1a1 1 0 1 0 0-2v-3a1 1 0 0 0-1-1H9Z" clipRule="evenodd" />
    </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
      <path fillRule="evenodd" d="M11.078 2.25c-.217-.065-.434-.1-.652-.107c-.527-.02-1.05-.02-1.574 0c-.218.007-.435.042-.652.107c-1.131.328-2.146.94-2.924 1.717a.998.998 0 0 0-.27 1.21c.11.242.29.426.51.562c.22.136.474.22.738.257c.264.038.525.027.776-.023c.251-.05.492-.14.713-.264c.22-.123.42-.293.593-.494a.998.998 0 0 1 1.63.313c.195.34.332.703.403 1.079c.07.375.093.757.07 1.133c-.023.376-.104.74-.24 1.087a.998.998 0 0 0 .27 1.21c.22.22.493.368.793.42c.3.05.603.042.896-.023c.293-.065.57-.18.81-.343a.998.998 0 0 0 .27-1.21c-.129-.26-.306-.475-.527-.642c-.22-.167-.475-.275-.746-.322c-.27-.048-.537-.058-.8-.023c-.264.035-.515.12-.742.247c-.228.128-.43.3-.6.502a.998.998 0 0 1-1.63-.313c-.244-.423-.4-.89-.448-1.375a15.263 15.263 0 0 1 0-2.25c.048-.485.204-.952.448-1.375a.998.998 0 0 1 1.63.313c.17.202.372.374.6.502c.227.127.478.212.742.247c.263.035.53.025.8-.023c.27-.047.526-.155.746-.322c.22-.167.398-.382.527-.642a.998.998 0 0 0-.27-1.21c-.778-.778-1.793-1.39-2.924-1.717Z" clipRule="evenodd" />
      <path fillRule="evenodd" d="M10 5.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9ZM8.5 10a1.5 1.5 0 1 1 3 0a1.5 1.5 0 0 1-3 0Z" clipRule="evenodd" />
    </svg>
);


const App: React.FC = () => {
    const {
        chatHistory,
        shortTermMemory,
        longTermMemory,
        systemLogs,
        isLoading,
        sendMessage,
        forgetTurn,
        whatIfSTM,
        setWhatIfSTM,
        whatIfLTM,
        setWhatIfLTM,
        isInsightsModalOpen,
        openInsightsModal,
        closeInsightsModal,
        isLogModalOpen,
        openLogModal,
        closeLogModal,
        isMemoryModalOpen,
        openMemoryModal,
        closeMemoryModal,
        isInfoModalOpen,
        openInfoModal,
        closeInfoModal,
        isSettingsModalOpen,
        openSettingsModal,
        closeSettingsModal,
        theme,
        setTheme,
        customBackgroundImage,
        setCustomBackgroundImage,
        followUpContext,
        setFollowUpContext,
        stats,
        userApiKey,
        setUserApiKey,
        openRouterApiKey,
        setOpenRouterApiKey,
        chatModel,
        setChatModel,
        summarizationModel,
        setSummarizationModel,
        calibrationMethod,
        setCalibrationMethod,
        isMemoryPanelCollapsed,
        setIsMemoryPanelCollapsed,
        isLogPanelCollapsed,
        setIsLogPanelCollapsed,
        customModels,
        addCustomModel,
        removeCustomModel,
        saveSession,
        loadSession,
    } = useMemoryManager();

    const [scrollToMessageId, setScrollToMessageId] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<{ src: string; alt: string } | null>(null);
    const [showOnboarding, setShowOnboarding] = useState(true);
    
    // State for settings modal tab control during tour
    const [activeSettingsTab, setActiveSettingsTab] = useState<'theme' | 'api' | 'model' | 'appearance'>('theme');

    // State for header animation on mobile
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
    
    const { startTour } = useTour({
        openSettingsModal: () => {
            openSettingsModal();
        },
        closeSettingsModal,
        setActiveSettingsTab: (tab) => setActiveSettingsTab(tab)
    });

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleResize);

        handleResize(); // Initial check

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const isHeaderShrunk = isMobile && isScrolled;

    const handleScrollToTurn = (turnId: string) => {
        setScrollToMessageId(turnId);
    };

    const openImagePreview = (src: string, alt: string) => {
        setImagePreview({ src, alt });
    };

    const closeImagePreview = () => {
        setImagePreview(null);
    };
    
    const handleOnboardingComplete = () => {
        setShowOnboarding(false);
        // Start the tour after a brief delay to allow fade out
        setTimeout(() => {
            startTour();
        }, 800);
    };
    
    const handleRestartTour = () => {
        closeSettingsModal();
        // Give time for modal close animation before starting tour
        setTimeout(() => {
            startTour();
        }, 500);
    };

    const memoizedTokenUsageView = useMemo(() => (
        <TokenUsageView 
            ltmTokens={stats.ltmTokenCount}
            stmTokens={stats.stmTokenCount}
            hypotheticalTotalTokens={stats.hypotheticalTotalTokenCount}
        />
    ), [stats.ltmTokenCount, stats.stmTokenCount, stats.hypotheticalTotalTokenCount]);

    const renderBackground = () => {
        if (theme === 'custom' && customBackgroundImage) {
            return (
                <>
                    <div 
                        className="fixed inset-0 -z-10 bg-cover bg-center transition-all duration-500"
                        style={{ backgroundImage: `url(${customBackgroundImage})` }}
                    />
                    <div className='fixed inset-0 -z-10 bg-black/40' />
                </>
            );
        }
        switch(theme) {
            case 'aura': return <AuraThemeBackground />;
            case 'black-hole': return <BlackHoleThemeBackground />;
            case 'prism': return <PrismBackground />;
            case 'milkyway': return <GalaxyBackground />;
            case 'matrix': return <MatrixBackground />;
            case 'default':
            default:
                return <AuroraBackground />;
        }
    };
    
    return (
        <div className="relative min-h-screen">
            {renderBackground()}
            <div className={`relative z-10 transition-opacity duration-500 ${showOnboarding ? 'opacity-0' : 'opacity-100'}`}>
                <header className={`sticky top-0 z-20 mb-6 transition-all duration-300 ease-out ${isHeaderShrunk ? 'p-2' : 'px-6 pt-6'}`}>
                     <div className={`transition-all duration-300 ease-out border border-white/20 bg-white/10 backdrop-blur-md shadow-lg ${isHeaderShrunk ? 'rounded-full' : 'rounded-2xl'}`}>
                        <div className={`flex items-center justify-between transition-all duration-300 ease-out ${isHeaderShrunk ? 'px-4 py-2' : 'px-6 py-4'}`}>
                            {/* Left Spacer - transitions width instead of being removed */}
                            <div className={`flex-shrink-0 transition-all duration-300 ease-out ${isHeaderShrunk ? 'w-0' : 'w-20'}`}></div>

                            {/* Centered Title */}
                            <div className={`flex-grow flex ${isHeaderShrunk ? 'justify-start' : 'justify-center'}`}>
                                <div className={isHeaderShrunk ? 'text-left' : 'text-center'}>
                                    <h1 className={`font-semibold text-white transition-all duration-300 ${isHeaderShrunk ? 'text-base' : ''}`}>Incremental Context Distillation</h1>
                                    {/* Subtitle - transitions height and opacity instead of being removed */}
                                    <div className={`grid transition-all duration-300 ease-out ${isHeaderShrunk ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
                                        <div className="overflow-hidden min-h-0">
                                            <p className={`text-xs text-white/80 transition-opacity duration-300 ease-out ${isHeaderShrunk ? 'opacity-0' : 'opacity-100'}`}>
                                                An LLM Memory Management Demo
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Right Icons */}
                            <div className={`flex-shrink-0 flex items-center justify-end gap-2 ${isHeaderShrunk ? '' : 'w-20'}`}>
                                <button 
                                    id="info-button"
                                    onClick={openInfoModal} 
                                    className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors" 
                                    aria-label="Information"
                                >
                                    <InfoIcon />
                                </button>
                                <button 
                                    id="settings-button"
                                    onClick={openSettingsModal}
                                    className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors" 
                                    aria-label="Settings" 
                                >
                                    <SettingsIcon />
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="px-6 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column: Chat */}
                    <div id="chat-interface" className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6 self-start lg:sticky top-24">
                        <ChatInterface
                            history={chatHistory}
                            onSendMessage={sendMessage}
                            isLoading={isLoading}
                            whatIfLTM={whatIfLTM}
                            setWhatIfLTM={setWhatIfLTM}
                            whatIfSTM={whatIfSTM}
                            setWhatIfSTM={setWhatIfSTM}
                            followUpContext={followUpContext}
                            setFollowUpContext={setFollowUpContext}
                            scrollToMessageId={scrollToMessageId}
                            onScrollComplete={() => setScrollToMessageId(null)}
                            onImageClick={openImagePreview}
                            onSaveSession={saveSession}
                            onLoadSession={loadSession}
                        />
                    </div>

                    {/* Right Column: Memory, Logs, Analytics */}
                    <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
                        {memoizedTokenUsageView}
                        <div id="memory-panel">
                            {isMemoryPanelCollapsed ? (
                                <Card onClick={openMemoryModal} className="cursor-pointer group">
                                    <div className="p-4 border-b border-white/10">
                                        <h2 className="font-semibold text-xl text-cyan-400">Memory State</h2>
                                    </div>
                                </Card>
                            ) : (
                                <MemoryView 
                                    ltm={longTermMemory}
                                    stm={shortTermMemory}
                                    onForgetTurn={forgetTurn}
                                    onClick={openMemoryModal}
                                    onScrollToTurn={handleScrollToTurn}
                                />
                            )}
                        </div>
                        <div id="log-panel">
                             {isLogPanelCollapsed ? (
                                <Card onClick={openLogModal} className="cursor-pointer group">
                                   <div className="p-4 border-b border-white/10 flex justify-between items-center">
                                      <h2 className="font-semibold text-xl text-emerald-400">System Log</h2>
                                  </div>
                                </Card>
                             ) : (
                                <LogView logs={systemLogs} onClick={openLogModal} />
                             )}
                        </div>
                        <div className="flex justify-center">
                            <button 
                                id="insights-button"
                                onClick={openInsightsModal}
                                className="w-full px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-all text-sm font-medium active:scale-95"
                            >
                                View Cost Analysis
                            </button>
                        </div>
                    </div>
                </main>
            </div>
             {showOnboarding && <OnboardingScreen onComplete={handleOnboardingComplete} />}
            {isInsightsModalOpen && (
                <DetailedInsightsModal
                    onClose={closeInsightsModal}
                    stats={stats}
                />
            )}
            {isLogModalOpen && (
                <LogModal
                    onClose={closeLogModal}
                    logs={systemLogs}
                />
            )}
            {isMemoryModalOpen && (
                 <MemoryModal
                    onClose={closeMemoryModal}
                    ltm={longTermMemory}
                    stm={shortTermMemory}
                    onForgetTurn={forgetTurn}
                    onScrollToTurn={handleScrollToTurn}
                />
            )}
            {imagePreview && (
                <ImagePreviewModal
                    src={imagePreview.src}
                    alt={imagePreview.alt}
                    onClose={closeImagePreview}
                />
            )}
            {isInfoModalOpen && (
                <InfoModal onClose={closeInfoModal} />
            )}
            {isSettingsModalOpen && (
                <SettingsModal 
                    onClose={closeSettingsModal}
                    currentTheme={theme}
                    onThemeChange={setTheme}
                    onCustomImageUpload={setCustomBackgroundImage}
                    userApiKey={userApiKey}
                    onApiKeyChange={setUserApiKey}
                    openRouterApiKey={openRouterApiKey}
                    onOpenRouterApiKeyChange={setOpenRouterApiKey}
                    chatModel={chatModel}
                    onChatModelChange={setChatModel}
                    summarizationModel={summarizationModel}
                    onSummarizationModelChange={setSummarizationModel}
                    calibrationMethod={calibrationMethod}
                    onCalibrationMethodChange={setCalibrationMethod}
                    isMemoryPanelCollapsed={isMemoryPanelCollapsed}
                    onMemoryPanelCollapseChange={setIsMemoryPanelCollapsed}
                    isLogPanelCollapsed={isLogPanelCollapsed}
                    onLogPanelCollapseChange={setIsLogPanelCollapsed}
                    customModels={customModels}
                    onAddCustomModel={addCustomModel}
                    onRemoveCustomModel={removeCustomModel}
                    forcedActiveTab={activeSettingsTab}
                    onRestartTour={handleRestartTour}
                />
            )}
        </div>
    );
};

export default App;
