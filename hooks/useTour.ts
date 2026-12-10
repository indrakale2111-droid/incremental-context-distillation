
import { useEffect, useRef } from 'react';
import { driver } from "driver.js";

interface UseTourProps {
    openSettingsModal: () => void;
    closeSettingsModal: () => void;
    setActiveSettingsTab: (tab: 'api' | 'model' | 'theme' | 'appearance') => void;
}

export const useTour = ({ openSettingsModal, closeSettingsModal, setActiveSettingsTab }: UseTourProps) => {
    const driverObj = useRef<ReturnType<typeof driver> | null>(null);
    
    // Keep latest callbacks in a ref to avoid re-initializing the driver when they change
    const callbacksRef = useRef({ openSettingsModal, closeSettingsModal, setActiveSettingsTab });

    useEffect(() => {
        callbacksRef.current = { openSettingsModal, closeSettingsModal, setActiveSettingsTab };
    }, [openSettingsModal, closeSettingsModal, setActiveSettingsTab]);

    // Helper to wait for an element to appear in the DOM before driving to it
    const driveToStepWhenReady = (stepIndex: number, elementId: string) => {
        let attempts = 0;
        const maxAttempts = 30; // 3 seconds max wait
        
        const check = () => {
            const element = document.querySelector(elementId);
            // Also check if the element is visible (has width/height) to ensure animation is starting
            if (element && element.getBoundingClientRect().height > 0) {
                // Small buffer to ensure render paint is complete
                setTimeout(() => {
                    driverObj.current?.drive(stepIndex);
                }, 250);
            } else {
                attempts++;
                if (attempts < maxAttempts) {
                    setTimeout(check, 100);
                } else {
                    console.warn(`Tour timeout waiting for ${elementId}`);
                    // Fallback: try to drive anyway, even if element missing
                    driverObj.current?.drive(stepIndex);
                }
            }
        };
        check();
    };

    useEffect(() => {
        // Initialize driver ONLY ONCE
        driverObj.current = driver({
            showProgress: true,
            animate: true,
            allowClose: true,
            overlayOpacity: 0.6,
            doneBtnText: 'Done',
            nextBtnText: 'Next',
            prevBtnText: 'Back',
            popoverClass: 'driverjs-theme',
            steps: [
                // Index 0
                {
                    element: '#chat-interface',
                    popover: {
                        title: 'Your Command Center',
                        description: 'This is where you interact with the AI. You can type messages, attach images, or even speak your commands.',
                        side: 'right',
                        align: 'start'
                    }
                },
                // Index 1
                {
                    element: '#what-if-toggles',
                    popover: {
                        title: 'The "What-If" Engine',
                        description: 'This is the core of the demo. Toggle these switches OFF to see how the AI performs without its Short-Term or Long-Term memory.',
                        side: 'top'
                    }
                },
                // Index 2
                {
                    element: '#memory-panel',
                    popover: {
                        title: 'Memory Visualization',
                        description: 'Watch the AI\'s brain work. "STM" shows immediate context, while "LTM" shows the distilled narrative summary of your entire conversation.',
                        side: 'left'
                    }
                },
                // Index 3
                {
                    element: '#log-panel',
                    popover: {
                        title: 'System Logs',
                        description: 'Peek under the hood. See exactly when summarization triggers, how many tokens are used, and the cost of every operation.',
                        side: 'left'
                    }
                },
                // Index 4
                {
                    element: '#insights-button',
                    popover: {
                        title: 'Cost Analysis',
                        description: 'Click here anytime to see a detailed breakdown of how much money this memory technique is saving compared to standard methods.',
                        side: 'top'
                    }
                },
                // Index 5: Settings Button (Triggers Modal Open)
                {
                    element: '#settings-button',
                    popover: {
                        title: 'Configuration',
                        description: 'Let\'s configure your experience. We can change models and set API keys here.',
                        side: 'bottom',
                        onNextClick: () => {
                            // 1. Perform State Change
                            callbacksRef.current.openSettingsModal();
                            callbacksRef.current.setActiveSettingsTab('api');
                            
                            // 2. Wait for DOM and Drive to API Section (Index 6)
                            driveToStepWhenReady(6, '#api-key-section');
                        }
                    }
                },
                // Index 6: API Section (Inside Modal)
                {
                    element: '#api-key-section',
                    popover: {
                        title: 'Your Data stays Local',
                        description: 'Enter your own Google or OpenRouter API keys here. They are stored strictly in your browser\'s local storage.',
                        side: 'left',
                        align: 'start',
                        onNextClick: () => {
                            // 1. Perform State Change
                            callbacksRef.current.setActiveSettingsTab('model');

                            // 2. Wait for DOM and Drive to Model Section (Index 7)
                            driveToStepWhenReady(7, '#model-section');
                        },
                        onPrevClick: () => {
                            // 1. Close Modal
                            callbacksRef.current.closeSettingsModal();

                            // 2. Wait for modal to go away and Drive back to Settings Button (Index 5)
                            setTimeout(() => {
                                driverObj.current?.drive(5);
                            }, 300);
                        }
                    }
                },
                // Index 7: Model Section (Inside Modal)
                {
                    element: '#model-section',
                    popover: {
                        title: 'Swap the Brain',
                        description: 'Choose different models for Chatting vs. Summarization. Use a smart model for chat and a fast model for memory tasks.',
                        side: 'left',
                        align: 'start',
                        onNextClick: () => {
                            // 1. Close Modal
                            callbacksRef.current.closeSettingsModal();

                            // 2. Wait for main screen and Drive to Info Button (Index 8)
                            setTimeout(() => {
                                driverObj.current?.drive(8);
                            }, 500);
                        },
                        onPrevClick: () => {
                            // 1. Switch Tab back to API
                            callbacksRef.current.setActiveSettingsTab('api');

                            // 2. Wait for DOM and Drive back to API Section (Index 6)
                            driveToStepWhenReady(6, '#api-key-section');
                        }
                    }
                },
                // Index 8: Info Button
                {
                    element: '#info-button',
                    popover: {
                        title: 'Learn More',
                        description: 'Check out the Research paper, meet the developers, or view the project roadmap here.',
                        side: 'bottom',
                        align: 'end',
                        onPrevClick: () => {
                            // 1. Open Modal & Switch Tab
                            callbacksRef.current.openSettingsModal();
                            callbacksRef.current.setActiveSettingsTab('model');

                            // 2. Wait for DOM and Drive back to Model Section (Index 7)
                            driveToStepWhenReady(7, '#model-section');
                        }
                    }
                }
            ],
            onDestroyed: () => {
                // Optional cleanup
            }
        });
    }, []); // Empty dependency array ensures driver is not recreated

    const startTour = () => {
        callbacksRef.current.closeSettingsModal();
        // Allow any closing animations to finish
        setTimeout(() => {
            if (driverObj.current) {
                driverObj.current.drive(0);
            }
        }, 100);
    };

    return { startTour };
};
