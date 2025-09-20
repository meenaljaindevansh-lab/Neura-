export enum Sender {
  User = 'user',
  AI = 'ai',
}

// FIX: Add missing AssistantMode enum
export enum AssistantMode {
  Suggest = 'Suggest',
  Debug = 'Debug',
  Explain = 'Explain',
  Refine = 'Refine',
}

export type ResponseStyle = 'Quick' | 'Balanced' | 'Detailed';

export interface ChatMessage {
  id: string;
  text: string;
  sender: Sender;
  imageUrl?: string;
  isError?: boolean;
  timestamp?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastUpdated: number;
}