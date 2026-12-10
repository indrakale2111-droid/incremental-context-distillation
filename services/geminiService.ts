// This service now handles multiple AI providers (Google, OpenRouter).
import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import OpenAI from 'openai';
import { ChatMessage, MemoryUnit } from '../types';

// --- Provider and Response Normalization ---

export type AiProvider = 'google' | 'openrouter';

export interface NormalizedResponse {
    text: string;
    imageBase64?: string | null;
    usage: {
        promptTokens: number;
        completionTokens: number;
    };
}

export const getProviderForModel = (modelId: string): AiProvider => {
    return modelId.includes('/') ? 'openrouter' : 'google';
};


// --- Client Initialization ---

const getGoogleAiClient = (userApiKey?: string | null) => {
    const defaultKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (userApiKey && userApiKey.trim().length > 0) {
        return new GoogleGenAI({ apiKey: userApiKey.trim() });
    }
    if (defaultKey && defaultKey.trim().length > 0) {
        return new GoogleGenAI({ apiKey: defaultKey });
    }
    return null;
};

const getOpenAiClient = (userApiKey?: string | null) => {
    const defaultKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    const apiKey = (userApiKey && userApiKey.trim().length > 0) ? userApiKey.trim() : defaultKey;
  
    if (!apiKey || apiKey.trim().length === 0) {
      return null;
    }
  
    return new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: apiKey,
      defaultHeaders: {
        'HTTP-Referer': 'https://llm-memory-demo.web.app/',
        'X-Title': 'Incremental Context Distillation Demo',
      },
      dangerouslyAllowBrowser: true,
    });
};


// --- Token Estimation & Mocking ---

export const estimateTokenCount = (text: string): number => {
    if (!text) return 0;
    return Math.ceil(text.length / 4);
};

const getMockResponse = async (prompt: string, hasImage?: boolean, followUpContext?: string | null): Promise<NormalizedResponse> => {
    await new Promise(res => setTimeout(res, 1000));
    let text = "This is a mocked response. Please provide a valid API key to use this model. ";
    if (prompt.toLowerCase().includes("summarize")) {
        text = "This is a mock summary of the conversation held in short-term memory.";
    } else if (followUpContext) {
        text += `I'm pretending to be an AI, focusing on your follow-up about: "${followUpContext.substring(0, 50)}..."`;
    } else if (hasImage) {
        text += "I'm pretending to be an AI, looking at the image you sent.";
    } else {
        text += "I'm pretending to be an AI, recalling our conversation.";
    }
    
    return {
        text: text,
        usage: {
            promptTokens: estimateTokenCount(prompt) + (hasImage ? 50 : 0),
            completionTokens: estimateTokenCount(text),
        },
    };
};

// --- Core API Functions ---

// Main router for chat responses
export const getChatResponse = async (
    ltm: string, 
    stm: MemoryUnit[], 
    latestMessage: string, 
    followUpContext: string | null,
    image: { mimeType: string; base64Data: string; dataUrl: string; } | undefined,
    isEditing: boolean = false,
    apiKeys: { google: string | null; openrouter: string | null },
    model: string
): Promise<NormalizedResponse> => {
    const provider = getProviderForModel(model);

    if (provider === 'openrouter') {
        return getOpenRouterChatResponse(ltm, stm, latestMessage, image?.dataUrl, apiKeys.openrouter, model);
    } else { // 'google'
        return getGoogleChatResponse(ltm, stm, latestMessage, followUpContext, image, isEditing, apiKeys.google, model);
    }
};

async function getGoogleChatResponse(
    ltm: string, 
    stm: MemoryUnit[], 
    latestMessage: string, 
    followUpContext: string | null,
    image: { mimeType: string; base64Data: string } | undefined,
    isEditing: boolean,
    userApiKey: string | null,
    chatModel: string
): Promise<NormalizedResponse> {
    const ai = getGoogleAiClient(userApiKey);
    
    let promptText: string;
    if (isEditing) {
        promptText = latestMessage;
    } else {
        const stmHistory = stm.map(turn => {
            const imageRef = turn.imageFileName ? ` [Attached image: ${turn.imageFileName}]` : '';
            return `${turn.role === 'user' ? 'User' : 'AI'}: ${turn.text}${imageRef}`;
        }).join('\n');

        promptText = `
You are a helpful AI assistant with a memory system.
Based on the long-term summary and the recent conversation, provide a coherent response to the user's latest message.
${followUpContext ? `\n**IMPORTANT CONTEXT TO ADDRESS (The user is asking a follow-up question about this specific previous AI response. Address this directly in your answer):**\n"""\n${followUpContext}\n"""` : ''}

**CONVERSATION SUMMARY (Long-Term Memory):**
${ltm || 'None yet.'}

**RECENT CONVERSATION (Short-Term Memory):**
${stmHistory}

**User:** ${latestMessage}
**AI:**`;
    }

    if (!ai) return getMockResponse(promptText, !!image, followUpContext);

    try {
        let genAIContents: any;
        let model = chatModel;
        let config: any = {};

        if (image) {
            genAIContents = {
                parts: [
                    { text: promptText },
                    { inlineData: { mimeType: image.mimeType, data: image.base64Data } }
                ]
            };
            if (isEditing) {
                model = 'gemini-2.0-flash-exp';
                config.responseModalities = [Modality.IMAGE, Modality.TEXT];
            }
        } else {
            genAIContents = promptText;
        }

        const response = await ai.models.generateContent({ model, contents: genAIContents, config });

        let text = '';
        let imageBase64: string | null = null;
        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.text) text += part.text;
                else if (part.inlineData) imageBase64 = part.inlineData.data;
            }
        }
        if (!text && !imageBase64) text = response.text;
        
        return {
            text: text.trim(),
            imageBase64,
            usage: {
                promptTokens: response.usageMetadata?.promptTokenCount ?? 0,
                completionTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
            }
        };
    } catch (error) {
        console.error("Error in getGoogleChatResponse:", error);
        throw error;
    }
}

async function getOpenRouterChatResponse(
    ltm: string,
    stm: MemoryUnit[],
    latestMessage: string,
    imageDataUrl: string | undefined,
    apiKey: string | null,
    model: string
): Promise<NormalizedResponse> {
    const ai = getOpenAiClient(apiKey);
    
    // FIX: Explicitly type stmHistory to prevent TypeScript from widening the 'role' property to 'string'.
    const stmHistory: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = stm.map(turn => ({
        role: turn.role,
        content: turn.text,
    }));

    const systemPrompt = `You are a helpful AI assistant with a memory system. This is the conversation summary (Long-Term Memory): ${ltm || 'None yet.'}`;

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: 'system', content: systemPrompt },
        ...stmHistory,
    ];

    let userContent: any = [{ type: 'text', text: latestMessage }];
    if (imageDataUrl) {
        userContent.push({ type: 'image_url', image_url: { url: imageDataUrl } });
    }
    messages.push({ role: 'user', content: userContent });

    if (!ai) return getMockResponse(latestMessage, !!imageDataUrl);

    try {
        const completion = await ai.chat.completions.create({
            model: model,
            messages: messages,
        });

        const text = completion.choices[0]?.message?.content ?? '';
        return {
            text: text,
            usage: {
                promptTokens: completion.usage?.prompt_tokens ?? 0,
                completionTokens: completion.usage?.completion_tokens ?? 0,
            }
        };

    } catch (error) {
        console.error("Error in getOpenRouterChatResponse:", error);
        throw error;
    }
}

export const summarizeContent = async (content: string, apiKeys: { google: string | null; openrouter: string | null }, model: string): Promise<NormalizedResponse> => {
    const provider = getProviderForModel(model);
    const prompt = `Concisely summarize the following conversation transcript. Extract key facts, topics, decisions, and outcomes. The summary should be a dense narrative that can be used as future context. If images were mentioned, note their filenames and whether they were attached by the user or generated by the AI.\n\n**TRANSCRIPT:**\n${content}\n\n**SUMMARY:**`;

    if (provider === 'openrouter') {
        const ai = getOpenAiClient(apiKeys.openrouter);
        if (!ai) return getMockResponse(prompt);
        const completion = await ai.chat.completions.create({
            model: model,
            messages: [{ role: 'user', content: prompt }],
        });
        return {
            text: completion.choices[0]?.message?.content ?? '',
            usage: {
                promptTokens: completion.usage?.prompt_tokens ?? 0,
                completionTokens: completion.usage?.completion_tokens ?? 0,
            }
        };
    } else { // 'google'
        const ai = getGoogleAiClient(apiKeys.google);
        if (!ai) return getMockResponse(prompt);
        const response = await ai.models.generateContent({ model: model, contents: prompt });
        return {
            text: response.text,
            usage: {
                promptTokens: response.usageMetadata?.promptTokenCount ?? 0,
                completionTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
            }
        };
    }
};

export const getCalibrationResponse = async (apiKeys: { google: string | null; openrouter: string | null }, model: string): Promise<NormalizedResponse> => {
    const provider = getProviderForModel(model);
    const prompt = `You are a helpful AI assistant with a memory system.
Based on the long-term summary and the recent conversation, provide a coherent response to the user's latest message.
**CONVERSATION SUMMARY (Long-Term Memory):**\nNone yet.
**RECENT CONVERSATION (Short-Term Memory):**
**User:**\n**AI:**`;

    if (provider === 'openrouter') {
        const ai = getOpenAiClient(apiKeys.openrouter);
        if (!ai) return getMockResponse(prompt);
        const completion = await ai.chat.completions.create({ model, messages: [{ role: 'user', content: prompt }] });
        return {
            text: completion.choices[0]?.message?.content ?? '',
            usage: { promptTokens: completion.usage?.prompt_tokens ?? 0, completionTokens: completion.usage?.completion_tokens ?? 0 }
        };
    } else { // 'google'
        const ai = getGoogleAiClient(apiKeys.google);
        if (!ai) return getMockResponse(prompt);
        const response = await ai.models.generateContent({ model, contents: prompt });
        return {
            text: response.text,
            usage: { promptTokens: response.usageMetadata?.promptTokenCount ?? 0, completionTokens: response.usageMetadata?.candidatesTokenCount ?? 0 }
        };
    }
};

export const generateImageFromApi = async (prompt: string, userApiKey: string | null): Promise<{ text: string; imageBase64: string | null; usageMetadata: any }> => {
    const ai = getGoogleAiClient(userApiKey); // Stays Google-only for now
    if (!ai) {
        await new Promise(res => setTimeout(res, 1000));
        return {
            text: `This is a mocked response with a generated image for your prompt: "${prompt.substring(0, 50)}..."`,
            imageBase64: 'R0lGODlhAQABAIABAP8AAP///yH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',
            usageMetadata: { promptTokenCount: estimateTokenCount(prompt), candidatesTokenCount: 25 }
        };
    }

    try {
        // FIX: Corrected parameters to align with Gemini API guidelines for image generation.
        // `contents` must be an object with parts, and `responseModalities` must only contain `Modality.IMAGE`.
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash-exp',
            contents: { parts: [{ text: prompt }] },
            config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
        });

        let text = '';
        let imageBase64: string | null = null;
        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.text) text += part.text;
                else if (part.inlineData) imageBase64 = part.inlineData.data;
            }
        }
        if (!text && imageBase64) {
            text = "Image generated successfully.";
        }
        
        return { text: text.trim(), imageBase64, usageMetadata: response.usageMetadata };
    } catch (error) {
        console.error("Error generating image:", error);
        throw error;
    }
};
