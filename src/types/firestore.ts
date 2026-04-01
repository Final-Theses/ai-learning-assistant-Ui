export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  themePreference: 'light' | 'dark' | 'auto';
  language: string;
  createdAt: number; 
  updatedAt: number; 
  emailVerified: boolean;
}

export interface UserSettings {
  uid: string;
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  aiModel: 'gpt-3.5' | 'gpt-4' | 'claude' | 'gemini';
  maxTokens: number;
  temperature: number;
  responseFormat: 'concise' | 'detailed' | 'bullet-points';
  autoSave: boolean;
  updatedAt: number; 
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  description?: string;
  topic?: string;
  messageCount: number;
  createdAt: number; 
  updatedAt: number; 
  lastMessagePreview?: string;
  archived: boolean;
  pinned: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number; 
  edited: boolean;
  editedAt?: number; 
  sources?: string[]; 
  metadata?: {
    tokens?: number;
    model?: string;
    duration?: number;
    documents?: Array<{
      docId: string;
      filename: string;
    }>;
  };
}

export interface Document {
  id: string;
  userId: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: number; 
  indexed: boolean;
  indexedAt?: number; 
  tags?: string[];
  description?: string;
  storagePath?: string;
  backendDocId?: string;
  syncedAt?: number;
  needsSync?: boolean;
  uploading?: boolean;
  uploadError?: string | null;
  totalPages?: number;
  totalChunks?: number;
  downloadUrl?: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  lastMessagePreview: string;
  updatedAt: number;
  messageCount: number;
}
