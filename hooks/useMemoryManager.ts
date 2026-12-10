


import { useState, useCallback, useEffect } from 'react';
import { ChatMessage, LogEntry, LogType, MemoryUnit, Stats } from '../types';
import { getChatResponse, summarizeContent, estimateTokenCount, getCalibrationResponse, generateImageFromApi, getProviderForModel } from '../services/geminiService';
import { STM_CAPACITY, LTM_SUMMARY_CAPACITY, TOKEN_COST_INPUT, TOKEN_COST_OUTPUT, DEFAULT_CHAT_MODEL, DEFAULT_SUMMARY_MODEL, ModelDefinition } from '../constants';

const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // remove data url prefix: "data:image/png;base64,"
            resolve(result.split(',')[1]);
        };
        reader.onerror = (error) => reject(error);
    });

const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });

const getInitialBoolean = (key: string, defaultValue: boolean): boolean => {
    const stored = localStorage.getItem(key);
    return stored ? stored === 'true' : defaultValue;
};

// Type for the session state object
interface SessionState {
    longTermMemory: string;
    ltmSummaries: string[];
    shortTermMemory: MemoryUnit[];
    chatHistory: ChatMessage[];
    systemLogs: LogEntry[];
    stats: Stats;
    turnCounter: number;
}


export const useMemoryManager = () => {
    // Core state
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [shortTermMemory, setShortTermMemory] = useState<MemoryUnit[]>([]);
    const [longTermMemory, setLongTermMemory] = useState<string>('');
    const [ltmSummaries, setLtmSummaries] = useState<string[]>([]);
    const [turnCounter, setTurnCounter] = useState(0);
    const [followUpContext, setFollowUpContext] = useState<{ messageId: string; text: string; image?: { dataUrl: string, fileName: string } } | null>(null);

    // UI/Log state
    const [systemLogs, setSystemLogs] = useState<LogEntry[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isInsightsModalOpen, setInsightsModalOpen] = useState(false);
    const [isLogModalOpen, setLogModalOpen] = useState(false);
    const [isMemoryModalOpen, setMemoryModalOpen] = useState(false);
    const [isInfoModalOpen, setInfoModalOpen] = useState(false);
    const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
    const [theme, setTheme] = useState('default'); // 'default', 'aura', 'black-hole', 'custom'
    const [customBackgroundImage, setCustomBackgroundImage] = useState<string | null>(null);
    const [isMemoryPanelCollapsed, _setIsMemoryPanelCollapsed] = useState(() => getInitialBoolean('isMemoryPanelCollapsed', false));
    const [isLogPanelCollapsed, _setIsLogPanelCollapsed] = useState(() => getInitialBoolean('isLogPanelCollapsed', false));
    const [userApiKey, _setUserApiKey] = useState<string | null>(() => localStorage.getItem('userApiKey')?.trim() || null);
    const [openRouterApiKey, _setOpenRouterApiKey] = useState<string | null>(() => localStorage.getItem('openRouterApiKey')?.trim() || null);

    // Model Selection State
    const [chatModel, _setChatModel] = useState<string>(() => localStorage.getItem('chatModel') || DEFAULT_CHAT_MODEL);
    const [summarizationModel, _setSummarizationModel] = useState<string>(() => localStorage.getItem('summarizationModel') || DEFAULT_SUMMARY_MODEL);
    const [calibrationMethod, _setCalibrationMethod] = useState<'accurate' | 'estimate'>(
        () => (localStorage.getItem('calibrationMethod') as 'accurate' | 'estimate') || 'estimate'
    );
    const [customModels, _setCustomModels] = useState<ModelDefinition[]>(() => {
        try {
            const stored = localStorage.getItem('customModels');
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    });


    // "What-If" toggles
    const [whatIfLTM, setWhatIfLTM] = useState<boolean>(true);
    const [whatIfSTM, setWhatIfSTM] = useState<boolean>(true);

    // Stats and cost tracking state
    const [stats, setStats] = useState<Stats>({
        ltmTokenCount: 0,
        stmTokenCount: 0,
        hypotheticalTotalTokenCount: 0,
        actualSessionCost: 0,
        hypotheticalSessionCost: 0,
    });
    const [promptTemplateTokens, setPromptTemplateTokens] = useState(0);
    
    // Logging utility
    const addLog = useCallback((type: LogType, message: string) => {
        setSystemLogs(prev => [...prev, {
            id: crypto.randomUUID(),
            timestamp: new Date().toLocaleTimeString(),
            type,
            message
        }]);
    }, []);

    const getModelDisplayNameForLog = useCallback((modelId: string): string => {
        const provider = getProviderForModel(modelId);
        const isUsingDefaultOpenRouterKey = !openRouterApiKey;

        if (provider === 'openrouter' && isUsingDefaultOpenRouterKey) {
            return modelId.replace(':free', '');
        }
        return modelId;
    }, [openRouterApiKey]);
    
    // API Key setters
    const setUserApiKey = (key: string | null) => {
        const newKey = key?.trim() || null;
        if (newKey === userApiKey) return; // No change, do nothing.

        _setUserApiKey(newKey);

        if (newKey) {
            localStorage.setItem('userApiKey', newKey);
            addLog(LogType.SYSTEM, "Custom Google AI key has been set.");
        } else {
            localStorage.removeItem('userApiKey');
            // Only log removal if a key existed previously.
            if (userApiKey) {
                addLog(LogType.SYSTEM, "Custom Google AI key removed. Reverting to default.");
            }
        }
    };
    
    // Model setters
    const setChatModel = (model: string) => {
        _setChatModel(model);
        localStorage.setItem('chatModel', model);
        addLog(LogType.SYSTEM, `Chat model set to: ${getModelDisplayNameForLog(model)}`);
    };
    const setSummarizationModel = (model: string) => {
        _setSummarizationModel(model);
        localStorage.setItem('summarizationModel', model);
        addLog(LogType.SYSTEM, `Summarization model set to: ${getModelDisplayNameForLog(model)}`);
    };
    const setCalibrationMethod = (method: 'accurate' | 'estimate') => {
        _setCalibrationMethod(method);
        localStorage.setItem('calibrationMethod', method);
        addLog(LogType.SYSTEM, `Token calibration method set to: ${method}`);
    };

    const setOpenRouterApiKey = (key: string | null) => {
        const newKey = key?.trim() || null;
        if (newKey === openRouterApiKey) return; // No change, do nothing.
        
        _setOpenRouterApiKey(newKey);
        
        if (newKey) {
            localStorage.setItem('openRouterApiKey', newKey);
            addLog(LogType.SYSTEM, "Custom OpenRouter key has been set.");
        } else {
            localStorage.removeItem('openRouterApiKey');
            // Only log removal if a key existed previously.
            if (openRouterApiKey) {
                addLog(LogType.SYSTEM, "Custom OpenRouter key removed. Reverting to default.");
            }

            // If the key is removed, check if any custom models are selected and revert them.
            const isChatModelCustom = customModels.some(m => m.id === chatModel);
            if (isChatModelCustom) {
                setChatModel(DEFAULT_CHAT_MODEL);
                addLog(LogType.WARNING, `Chat model was reverted to default because the required OpenRouter API key was removed.`);
            }
    
            const isSummarizationModelCustom = customModels.some(m => m.id === summarizationModel);
            if (isSummarizationModelCustom) {
                setSummarizationModel(DEFAULT_SUMMARY_MODEL);
                addLog(LogType.WARNING, `Summarization model was reverted to default because the required OpenRouter API key was removed.`);
            }
        }
    };
    
    // Custom Model Management
    const addCustomModel = useCallback((modelId: string) => {
        if (!modelId.trim() || !modelId.includes('/')) {
            addLog(LogType.WARNING, `Invalid custom model ID format: "${modelId}"`);
            return;
        }
        if (customModels.some(m => m.id === modelId)) {
            addLog(LogType.INFO, `Custom model "${modelId}" already exists.`);
            return;
        }
        const newModel: ModelDefinition = {
            id: modelId,
            name: modelId.replace('/', ' '),
            provider: 'openrouter',
            isCustom: true,
        };
        const newCustomModels = [...customModels, newModel];
        _setCustomModels(newCustomModels);
        localStorage.setItem('customModels', JSON.stringify(newCustomModels));
        addLog(LogType.SUCCESS, `Added custom model: ${modelId}`);
    }, [customModels, addLog]);

    const removeCustomModel = useCallback((modelId: string) => {
        const newCustomModels = customModels.filter(m => m.id !== modelId);
        _setCustomModels(newCustomModels);
        localStorage.setItem('customModels', JSON.stringify(newCustomModels));
        addLog(LogType.SYSTEM, `Removed custom model: ${modelId}`);

        if (chatModel === modelId) {
            setChatModel(DEFAULT_CHAT_MODEL);
            addLog(LogType.WARNING, `Chat model was set to the removed custom model. Reverting to default: ${DEFAULT_CHAT_MODEL}`);
        }
        if (summarizationModel === modelId) {
            setSummarizationModel(DEFAULT_SUMMARY_MODEL);
            addLog(LogType.WARNING, `Summarization model was set to the removed custom model. Reverting to default: ${DEFAULT_SUMMARY_MODEL}`);
        }
    }, [customModels, addLog, chatModel, summarizationModel, setChatModel, setSummarizationModel]);
    
    // Appearance Setters
    const setIsMemoryPanelCollapsed = (collapsed: boolean) => {
        _setIsMemoryPanelCollapsed(collapsed);
        localStorage.setItem('isMemoryPanelCollapsed', String(collapsed));
    };

    const setIsLogPanelCollapsed = (collapsed: boolean) => {
        _setIsLogPanelCollapsed(collapsed);
        localStorage.setItem('isLogPanelCollapsed', String(collapsed));
    };


    const handleApiError = useCallback((error: unknown, context: string): ChatMessage => {
        let errorMessage = `Sorry, an error occurred during ${context}.`;
        let logMessage = `Error during ${context}.`;

        if (error instanceof Error) {
            const lowerCaseMessage = error.message.toLowerCase();
            logMessage = `Error during ${context}: ${error.message}`;

            if (lowerCaseMessage.includes('api key not valid') || lowerCaseMessage.includes('invalid api key')) {
                errorMessage = "The provided API key appears to be invalid. Please check it in the settings or clear it to use the default key.";
                logMessage = "API call failed due to an invalid API key.";
            }
        }
        
        addLog(LogType.ERROR, logMessage);
        console.error(`API Error during ${context}:`, error);

        // FIX: Explicitly typing the returned object ensures its 'role' property is not widened to a generic 'string' by TypeScript, which would cause a type error.
        const errorTurn: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'assistant',
            text: errorMessage,
            tokenCount: 0
        };
        return errorTurn;
    }, [addLog]);


    useEffect(() => {
        const calibrateTokenCounter = async () => {
            if (calibrationMethod === 'estimate') {
                const fallbackEstimate = 75;
                addLog(LogType.SYSTEM, `Using estimated token count for base prompt: ${fallbackEstimate} tokens.`);
                setPromptTemplateTokens(fallbackEstimate);
                return;
            }

            addLog(LogType.SYSTEM, "Calibrating token counter with an API call for accuracy...");
            const startTime = Date.now();
            addLog(LogType.API_REQUEST, `Sending calibration request to ${getModelDisplayNameForLog(chatModel)} to determine base prompt token count.`);
            
            try {
                const response = await getCalibrationResponse({ google: userApiKey, openrouter: openRouterApiKey }, chatModel);
                const duration = Date.now() - startTime;
                
                const promptTokens = response.usage.promptTokens;
                const outputTokens = response.usage.completionTokens;

                let callCost = 0;
                if (getProviderForModel(chatModel) === 'google') {
                    callCost = ((promptTokens / 1_000_000) * TOKEN_COST_INPUT) + ((outputTokens / 1_000_000) * TOKEN_COST_OUTPUT);
                }

                if (promptTokens > 0) {
                    setPromptTemplateTokens(promptTokens);
                    addLog(LogType.API_RESPONSE, `Calibration complete (${duration}ms). Cost: $${callCost.toFixed(6)}. Base prompt is ${promptTokens} tokens.`);
                    
                    setStats(prev => ({
                        ...prev,
                        actualSessionCost: prev.actualSessionCost + callCost,
                        hypotheticalSessionCost: prev.hypotheticalSessionCost + callCost,
                    }));

                } else {
                    const fallbackEstimate = 75;
                    addLog(LogType.WARNING, `Calibration failed to return token count. Using fallback estimate: ${fallbackEstimate} tokens.`);
                    setPromptTemplateTokens(fallbackEstimate);
                }
            } catch (error) {
                const fallbackEstimate = 75;
                handleApiError(error, "token counter calibration");
                addLog(LogType.ERROR, `Calibration request failed. Using fallback token estimate: ${fallbackEstimate} tokens.`);
                setPromptTemplateTokens(fallbackEstimate);
            }
        };
        calibrateTokenCounter();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [addLog, userApiKey, openRouterApiKey, calibrationMethod, handleApiError, getModelDisplayNameForLog]);

    const compressLTM = useCallback(async (summariesToCompress: string[]) => {
        addLog(LogType.SYSTEM, `LTM summary capacity (${LTM_SUMMARY_CAPACITY}) reached. Compressing...`);
        const ltmContent = summariesToCompress.join('\n\n---\n\n');
        
        const startTime = Date.now();
        addLog(LogType.API_REQUEST, `Compressing LTM using ${getModelDisplayNameForLog(summarizationModel)}...`);

        try {
            const response = await summarizeContent(ltmContent, { google: userApiKey, openrouter: openRouterApiKey }, summarizationModel);
            const duration = Date.now() - startTime;
            const compressedSummary = response.text;

            const inputTokens = response.usage.promptTokens;
            const outputTokens = response.usage.completionTokens;
            let callCost = 0;
            if (getProviderForModel(summarizationModel) === 'google') {
                callCost = ((inputTokens / 1_000_000) * TOKEN_COST_INPUT) + ((outputTokens / 1_000_000) * TOKEN_COST_OUTPUT);
            }

            addLog(LogType.API_RESPONSE, `LTM compression finished (${duration}ms). Cost: $${callCost.toFixed(6)}. In: ${inputTokens}, Out: ${outputTokens} tokens.`);
            
            setLongTermMemory(compressedSummary);
            setLtmSummaries([compressedSummary]);
            addLog(LogType.SUCCESS, `LTM compressed. New length: ${compressedSummary.length}`);

            setStats(prev => ({
                ...prev,
                ltmTokenCount: outputTokens,
                actualSessionCost: prev.actualSessionCost + callCost,
                hypotheticalSessionCost: prev.hypotheticalSessionCost + callCost,
            }));

        } catch (error) {
            handleApiError(error, "LTM compression");
            setLongTermMemory(ltmContent); 
            setLtmSummaries(summariesToCompress);
        }
    }, [addLog, userApiKey, openRouterApiKey, summarizationModel, handleApiError, getModelDisplayNameForLog]);

    const summarizeStm = useCallback(async (stmSnapshot: MemoryUnit[]) => {
        if (stmSnapshot.length === 0) return;

        addLog(LogType.SYSTEM, `Turn counter hit ${STM_CAPACITY}. Distilling STM snapshot...`);
        const stmContent = stmSnapshot.map(turn => `${turn.role}: ${turn.text}${turn.imageFileName ? ` [Image: ${turn.imageFileName}]` : ''}`).join('\n');

        const startTime = Date.now();
        addLog(LogType.API_REQUEST, `Distilling STM to summary using ${getModelDisplayNameForLog(summarizationModel)}...`);
        
        try {
            const response = await summarizeContent(stmContent, { google: userApiKey, openrouter: openRouterApiKey }, summarizationModel);
            const duration = Date.now() - startTime;
            const summary = response.text;

            const inputTokens = response.usage.promptTokens;
            const summaryTokens = response.usage.completionTokens;

            let callCost = 0;
            if (getProviderForModel(summarizationModel) === 'google') {
                callCost = ((inputTokens / 1_000_000) * TOKEN_COST_INPUT) + ((summaryTokens / 1_000_000) * TOKEN_COST_OUTPUT);
            }

            addLog(LogType.API_RESPONSE, `STM distillation finished (${duration}ms). Cost: $${callCost.toFixed(6)}. In: ${inputTokens}, Out: ${summaryTokens} tokens.`);
            addLog(LogType.SUCCESS, `Distilled STM snapshot into summary. Length: ${summary.length}`);

            const newLtmSummaries = [...ltmSummaries, summary];
            setLtmSummaries(newLtmSummaries);

            if (newLtmSummaries.length >= LTM_SUMMARY_CAPACITY) {
                await compressLTM(newLtmSummaries);
            } else {
                setLongTermMemory(newLtmSummaries.join('\n\n---\n\n'));
                setStats(prev => ({
                    ...prev,
                    ltmTokenCount: prev.ltmTokenCount + summaryTokens,
                    actualSessionCost: prev.actualSessionCost + callCost,
                    hypotheticalSessionCost: prev.hypotheticalSessionCost + callCost,
                }));
            }
        } catch (error) {
            handleApiError(error, "STM distillation");
        }
    }, [ltmSummaries, addLog, compressLTM, userApiKey, openRouterApiKey, summarizationModel, handleApiError, getModelDisplayNameForLog]);

    const sendMessage = useCallback(async (userMessage: string, imageFile?: File | null) => {
        if ((!userMessage.trim() && !imageFile) || isLoading) return;

        const provider = getProviderForModel(chatModel);

        if (userMessage.startsWith('[Image Generation Prompt]:')) {
            if (provider === 'openrouter') {
                const errorTurn: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', text: "Image generation is currently only supported for Google Gemini models.", tokenCount: 0 };
                setChatHistory(prev => [...prev, errorTurn]);
                addLog(LogType.ERROR, "Image generation attempted with an OpenRouter model, which is not supported.");
                return;
            }
            // ... existing Gemini image generation logic ...
            const promptMatch = userMessage.match(/:\s*"(.*)"/s);
            const prompt = promptMatch ? promptMatch[1] : '';

            if (!prompt) {
                addLog(LogType.ERROR, "Could not parse image generation prompt.");
                return;
            }

            setIsLoading(true);
            const userTurnText = `Generate an image of: "${prompt}"`;
            const optimisticUserTurn: ChatMessage = { id: crypto.randomUUID(), role: 'user', text: userTurnText, tokenCount: 0 };
            setChatHistory(prev => [...prev, optimisticUserTurn]);
            addLog(LogType.API_REQUEST, `Sending image generation request for: "${prompt}"`);
            const startTime = Date.now();

            try {
                const { text: aiResponseText, imageBase64, usageMetadata } = await generateImageFromApi(prompt, userApiKey);
                const duration = Date.now() - startTime;

                const inputTokens = usageMetadata?.promptTokenCount ?? estimateTokenCount(userTurnText);
                const outputTokens = usageMetadata?.candidatesTokenCount ?? estimateTokenCount(aiResponseText);
                const callCost = ((inputTokens / 1_000_000) * TOKEN_COST_INPUT) + ((outputTokens / 1_000_000) * TOKEN_COST_OUTPUT);
                addLog(LogType.API_RESPONSE, `Image generation response received (${duration}ms). Cost: $${callCost.toFixed(6)}. In: ${inputTokens}, Out: ${outputTokens} tokens.`);

                const aiTurnChatMessage: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', text: aiResponseText, tokenCount: outputTokens };
                if (imageBase64) aiTurnChatMessage.image = { fileName: `${prompt.slice(0, 30).replace(/\s/g, '_')}.png`, dataUrl: `data:image/png;base64,${imageBase64}` };
                
                const finalUserTurn = { ...optimisticUserTurn, tokenCount: inputTokens };
                setChatHistory([...chatHistory, finalUserTurn, aiTurnChatMessage]);

                const userMemoryUnit: MemoryUnit = { id: finalUserTurn.id, role: 'user', text: finalUserTurn.text, tokenCount: finalUserTurn.tokenCount };
                const aiMemoryUnit: MemoryUnit = { id: aiTurnChatMessage.id, role: 'assistant', text: aiResponseText, tokenCount: outputTokens, imageFileName: aiTurnChatMessage.image?.fileName, imageBase64: imageBase64 ?? undefined, imageMimeType: imageBase64 ? 'image/png' : undefined };
                
                let updatedSTM = [...shortTermMemory, userMemoryUnit, aiMemoryUnit];
                if (updatedSTM.length > STM_CAPACITY * 2) updatedSTM = updatedSTM.slice(-(STM_CAPACITY * 2));
                setShortTermMemory(updatedSTM);
                
                const newTurnCount = turnCounter + 1;
                const newStmTokenCount = updatedSTM.reduce((sum, turn) => sum + turn.tokenCount, 0);
                const newHypotheticalTokenCount = [...chatHistory, finalUserTurn, aiTurnChatMessage].reduce((sum, msg) => sum + msg.tokenCount, 0);

                setStats(prev => ({ ...prev, stmTokenCount: newStmTokenCount, hypotheticalTotalTokenCount: newHypotheticalTokenCount, actualSessionCost: prev.actualSessionCost + callCost, hypotheticalSessionCost: prev.hypotheticalSessionCost + callCost }));
                
                if (newTurnCount >= STM_CAPACITY) {
                    await summarizeStm(updatedSTM);
                    setTurnCounter(0);
                } else {
                    setTurnCounter(newTurnCount);
                }
            } catch (error) {
                setChatHistory(prev => [...prev, handleApiError(error, "image generation")]);
            } finally {
                setIsLoading(false);
            }
            return;
        }

        setIsLoading(true);

        const optimisticUserTurn: ChatMessage = { id: crypto.randomUUID(), role: 'user', text: userMessage, tokenCount: 0 };
        if (imageFile) optimisticUserTurn.image = { fileName: imageFile.name, dataUrl: await fileToDataUrl(imageFile) };
        else if (followUpContext?.image) optimisticUserTurn.image = { fileName: followUpContext.image.fileName, dataUrl: followUpContext.image.dataUrl };
        
        setChatHistory(prev => [...prev, optimisticUserTurn]);
        addLog(LogType.API_REQUEST, `Sending request to ${getModelDisplayNameForLog(chatModel)}... ${imageFile ? `(with image: ${imageFile.name})` : ''} ${followUpContext ? '(with follow-up context)' : ''}`);
        const startTime = Date.now();

        try {
            let imageForApi: { mimeType: string; base64Data: string; dataUrl: string; } | undefined = undefined;
            if (imageFile) {
                imageForApi = { mimeType: imageFile.type, base64Data: await fileToBase64(imageFile), dataUrl: optimisticUserTurn.image!.dataUrl };
            } else if (followUpContext?.image) {
                const [prefix, base64Data] = followUpContext.image.dataUrl.split(',');
                if (base64Data) {
                    const mimeType = prefix.match(/data:(.*);base64/)?.[1] || 'image/png';
                    imageForApi = { mimeType, base64Data, dataUrl: followUpContext.image.dataUrl };
                }
            }
            
            const isEditingRequest = !!(followUpContext && imageForApi && provider === 'google');
            if(imageForApi && provider === 'google') addLog(LogType.INFO, isEditingRequest ? 'Image editing request detected.' : 'Image understanding request detected.');
            
            const textContextForApi = (followUpContext && !isEditingRequest) ? followUpContext.text : null;

            const response = await getChatResponse(
                whatIfLTM ? longTermMemory : '', 
                whatIfSTM ? shortTermMemory : [], 
                userMessage, 
                textContextForApi, 
                imageForApi,
                isEditingRequest,
                { google: userApiKey, openrouter: openRouterApiKey },
                chatModel
            );
            const duration = Date.now() - startTime;

            const { text: aiResponseText, imageBase64, usage } = response;
            const apiInputTokens = usage.promptTokens;
            const outputTokens = usage.completionTokens;

            let callCost = 0;
            if (provider === 'google') {
                callCost = ((apiInputTokens / 1_000_000) * TOKEN_COST_INPUT) + ((outputTokens / 1_000_000) * TOKEN_COST_OUTPUT);
            }

            addLog(LogType.API_RESPONSE, `AI response received (${duration}ms). Cost: $${callCost.toFixed(6)}. In: ${apiInputTokens}, Out: ${outputTokens} tokens.`);

            const contextTokens = (whatIfLTM ? stats.ltmTokenCount : 0) + (whatIfSTM ? stats.stmTokenCount : 0);
            const derivedUserMessageTokens = Math.max(0, apiInputTokens - contextTokens - (provider === 'google' ? promptTemplateTokens : 0));
            const finalUserTurn: ChatMessage = { ...optimisticUserTurn, tokenCount: derivedUserMessageTokens };
            
            const aiTurnChatMessage: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', text: aiResponseText, tokenCount: outputTokens };
            if (imageBase64) aiTurnChatMessage.image = { fileName: `edited_${userMessage.slice(0, 20).replace(/\s/g, '_')}.png`, dataUrl: `data:image/png;base64,${imageBase64}` };
            
            const finalChatHistory = [...chatHistory, finalUserTurn, aiTurnChatMessage];
            setChatHistory(finalChatHistory);
            setFollowUpContext(null);

            const userMemoryUnit: MemoryUnit = { id: finalUserTurn.id, role: finalUserTurn.role, text: finalUserTurn.text, tokenCount: finalUserTurn.tokenCount, imageFileName: finalUserTurn.image?.fileName };
            const aiMemoryUnit: MemoryUnit = { id: aiTurnChatMessage.id, role: 'assistant', text: aiResponseText, tokenCount: outputTokens, imageFileName: aiTurnChatMessage.image?.fileName, imageBase64: imageBase64 ?? undefined, imageMimeType: imageBase64 ? 'image/png' : undefined };
            
            let updatedSTM = [...shortTermMemory, userMemoryUnit, aiMemoryUnit];
            if (updatedSTM.length > STM_CAPACITY * 2) updatedSTM = updatedSTM.slice(-(STM_CAPACITY * 2));
            setShortTermMemory(updatedSTM);

            const newTurnCount = turnCounter + 1;
            const newStmTokenCount = updatedSTM.reduce((sum, turn) => sum + turn.tokenCount, 0);
            const newHypotheticalTokenCount = finalChatHistory.reduce((sum, msg) => sum + msg.tokenCount, 0);
            const hypotheticalInputTokens = newHypotheticalTokenCount - outputTokens;

            let hypotheticalCost = 0;
            if (provider === 'google') {
                 hypotheticalCost = ((hypotheticalInputTokens / 1_000_000) * TOKEN_COST_INPUT) + ((outputTokens / 1_000_000) * TOKEN_COST_OUTPUT);
            }

            setStats(prev => ({
                ...prev,
                stmTokenCount: newStmTokenCount,
                hypotheticalTotalTokenCount: newHypotheticalTokenCount,
                actualSessionCost: prev.actualSessionCost + callCost,
                hypotheticalSessionCost: prev.hypotheticalSessionCost + hypotheticalCost
            }));
            
            if (newTurnCount >= STM_CAPACITY) {
                await summarizeStm(updatedSTM);
                setTurnCounter(0);
                addLog(LogType.SYSTEM, `Summarization triggered and counter reset to 0.`);
            } else {
                setTurnCounter(newTurnCount);
                addLog(LogType.INFO, `Turn counter is now ${newTurnCount}/${STM_CAPACITY}.`);
            }

        } catch (error) {
            setChatHistory(prev => [...prev, handleApiError(error, "fetching AI response")]);
        } finally {
            setIsLoading(false);
        }
    }, [
        isLoading, longTermMemory, shortTermMemory, chatHistory, whatIfLTM, whatIfSTM,
        addLog, turnCounter, summarizeStm, stats.ltmTokenCount, stats.stmTokenCount, promptTemplateTokens,
        followUpContext, userApiKey, openRouterApiKey, chatModel, summarizationModel, handleApiError, getModelDisplayNameForLog
    ]);

    const forgetTurn = useCallback((turnId: string) => {
        const messageIndex = shortTermMemory.findIndex(msg => msg.id === turnId);
        if (messageIndex === -1) return;

        const message = shortTermMemory[messageIndex];
        const turnStartIndex = message.role === 'user' ? messageIndex : messageIndex - 1;

        let newSTM: MemoryUnit[] = [];
        let logMessage = '';

        if (
            turnStartIndex >= 0 &&
            turnStartIndex + 1 < shortTermMemory.length &&
            shortTermMemory[turnStartIndex].role === 'user' &&
            shortTermMemory[turnStartIndex + 1].role === 'assistant'
        ) {
            const turnText = shortTermMemory[turnStartIndex].text.substring(0, 30);
            newSTM = shortTermMemory.filter((_, index) => index !== turnStartIndex && index !== turnStartIndex + 1);
            setTurnCounter(prev => Math.max(0, prev - 1));
            logMessage = `Manually forgot turn: "${turnText}...". Summarization counter decremented.`;
        } else {
            newSTM = shortTermMemory.filter(msg => msg.id !== turnId);
            logMessage = `Manually forgot a single message: "${message.text.substring(0, 30)}..." (no turn partner found).`;
        }
        
        setShortTermMemory(newSTM);
        const newStmTokenCount = newSTM.reduce((sum, turn) => sum + turn.tokenCount, 0);
        setStats(prev => ({
            ...prev,
            stmTokenCount: newStmTokenCount
        }));
        addLog(LogType.WARNING, logMessage);

    }, [shortTermMemory, addLog]);

    // Session Management
    const saveSession = useCallback(() => {
        const sessionState: SessionState = {
            longTermMemory,
            ltmSummaries,
            shortTermMemory,
            chatHistory,
            systemLogs,
            stats,
            turnCounter,
        };
        const blob = new Blob([JSON.stringify(sessionState, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        a.download = `icd-session-${timestamp}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        addLog(LogType.SYSTEM, 'Session state saved to file.');
    }, [longTermMemory, ltmSummaries, shortTermMemory, chatHistory, systemLogs, stats, turnCounter, addLog]);

    const loadSession = useCallback((fileContent: string) => {
        try {
            const sessionState: SessionState = JSON.parse(fileContent);

            if (
                !sessionState.hasOwnProperty('longTermMemory') ||
                !sessionState.hasOwnProperty('shortTermMemory') ||
                !sessionState.hasOwnProperty('chatHistory') ||
                !sessionState.hasOwnProperty('stats')
            ) {
                throw new Error('Invalid session file format.');
            }

            setLongTermMemory(sessionState.longTermMemory);
            setLtmSummaries(sessionState.ltmSummaries || [sessionState.longTermMemory]);
            setShortTermMemory(sessionState.shortTermMemory);
            setChatHistory(sessionState.chatHistory);
            setSystemLogs(sessionState.systemLogs || []);
            setStats(sessionState.stats);
            setTurnCounter(sessionState.turnCounter || 0);

            addLog(LogType.SUCCESS, 'Session loaded successfully from file.');
        } catch (error) {
            console.error('Failed to load session:', error);
            const message = error instanceof Error ? error.message : 'An unknown error occurred.';
            addLog(LogType.ERROR, `Failed to load session: ${message}`);
        }
    }, [addLog]);


    // Modal controls
    const openInsightsModal = () => setInsightsModalOpen(true);
    const closeInsightsModal = () => setInsightsModalOpen(false);
    const openLogModal = () => setLogModalOpen(true);
    const closeLogModal = () => setLogModalOpen(false);
    const openMemoryModal = () => setMemoryModalOpen(true);
    const closeMemoryModal = () => setMemoryModalOpen(false);
    const openInfoModal = () => setInfoModalOpen(true);
    const closeInfoModal = () => setInfoModalOpen(false);
    const openSettingsModal = () => setSettingsModalOpen(true);
    const closeSettingsModal = () => setSettingsModalOpen(false);


    return {
        chatHistory,
        shortTermMemory,
        longTermMemory,
        systemLogs,
        isLoading,
        sendMessage,
        forgetTurn,
        whatIfSTM, setWhatIfSTM,
        whatIfLTM, setWhatIfLTM,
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
    };
};
