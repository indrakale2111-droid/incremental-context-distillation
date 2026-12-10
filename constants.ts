// Memory Management
export const STM_CAPACITY = 10; // Number of turns before STM is distilled
export const LTM_SUMMARY_CAPACITY = 4; // Number of summaries before LTM is compressed

// AI Models
export const DEFAULT_CHAT_MODEL = 'gemini-2.5-flash';
export const DEFAULT_SUMMARY_MODEL = 'gemini-2.5-flash';

// --- Model Definitions ---
type ModelProvider = 'google' | 'openrouter';
export interface ModelDefinition {
    id: string; // The ID used by the API
    name: string; // The name for display in the UI
    provider: ModelProvider;
    isCustom?: boolean;
}

const GOOGLE_MODELS: ModelDefinition[] = [
    { id: 'gemini-2.5-flash', name: 'gemini-2.5-flash', provider: 'google' },
    { id: 'gemini-2.0-flash-exp', name: 'gemini-2.0-flash-exp', provider: 'google' },
    { id: 'gemini-2.0-flash', name: 'gemini-2.0-flash', provider: 'google' },
    { id: 'gemini-2.5-flash-lite', name: 'gemini-2.5-flash-lite', provider: 'google' },
    { id: 'gemini-2.5-pro', name: 'gemini-2.5-pro', provider: 'google' },
    { id: 'gemini-robotics-er-1.5-preview', name: 'gemini-robotics-er-1.5-preview', provider: 'google' },
    { id: 'gemma-3-12b-it', name: 'gemma-3-12b-it', provider: 'google' },
    { id: 'gemma-3-1b-it', name: 'gemma-3-1b-it', provider: 'google' },
    { id: 'gemma-3-27b-it', name: 'gemma-3-27b-it', provider: 'google' },
    { id: 'gemma-3-2b-it', name: 'gemma-3-2b-it', provider: 'google' },
    { id: 'gemma-3-4b-it', name: 'gemma-3-4b-it', provider: 'google' },
    { id: 'learnlm-2.0-flash-experimental', name: 'learnlm-2.0-flash-experimental', provider: 'google' },
];

const OPENROUTER_MODELS: ModelDefinition[] = [
    'minimax/minimax-m2:free',
    'openrouter/andromeda-alpha',
    'alibaba/tongyi-deepresearch-30b-a3b:free',
    'meituan/longcat-flash-chat:free',
    'nvidia/nemotron-nano-9b-v2:free',
    'deepseek/deepseek-chat-v3.1:free',
    'openai/gpt-oss-20b:free',
    'z-ai/glm-4.5-air:free',
    'qwen/qwen3-coder:free',
    'moonshotai/kimi-k2:free',
    'tencent/hunyuan-a13b-instruct:free',
    'deepseek/deepseek-r1:free',
    'deepseek/deepseek-chat-v3-0324:free',
    'qwen/qwen2.5-vl-32b-instruct:free',
    'meta-llama/llama-4-scout:free',
    'meta-llama/llama-4-maverick:free',
].map(id => ({
    id: id,
    name: id.replace(':free', '').replace('/', ' '),
    provider: 'openrouter'
}));


export const AVAILABLE_MODELS: ModelDefinition[] = [
    ...GOOGLE_MODELS,
    ...OPENROUTER_MODELS
];

// Cost Calculation (approximations per 1M tokens for Google models)
export const TOKEN_COST_INPUT = 0.30; 
export const TOKEN_COST_OUTPUT = 2.50;