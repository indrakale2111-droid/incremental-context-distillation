
export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    text: string;
    tokenCount: number;
    image?: {
        fileName: string;
        dataUrl: string;
    };
}

export interface MemoryUnit {
    id: string;
    role: 'user' | 'assistant';
    text: string;
    tokenCount: number;
    imageFileName?: string;
    imageBase64?: string;
    imageMimeType?: string;
}

export enum LogType {
    INFO = 'INFO',
    SUCCESS = 'SUCCESS',
    WARNING = 'WARNING',
    ERROR = 'ERROR',
    SYSTEM = 'SYSTEM',
    API_REQUEST = 'API_REQUEST',
    API_RESPONSE = 'API_RESPONSE'
}

export interface LogEntry {
    id: string;
    timestamp: string;
    type: LogType;
    message: string;
}

export interface Stats {
    ltmTokenCount: number;
    stmTokenCount: number;
    hypotheticalTotalTokenCount: number;
    actualSessionCost: number;
    hypotheticalSessionCost: number;
}
