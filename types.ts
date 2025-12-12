
export interface SimilarCase {
  title: string;
  description: string;
  outcome: string;
  similarity: number; // 0-100
}

export interface DiagnosisResult {
  condition: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  treatment_steps: string[];
  similar_cases: SimilarCase[];
}

export interface UpdateMedia {
  type: 'image' | 'video';
  uri: string;
}

export interface PetPost {
  id: string;
  title: string;
  imageUri: string; // Base64 or URL
  videoUri?: string; // Optional Base64 or URL
  description: string;
  author: string;
  avatar: string;
  likes: number; // Kept for legacy compatibility
  usefulCount?: number; // New metric for "Useful"
  timestamp: number;
  diagnosis?: DiagnosisResult; // If processed by AI
  tags: string[];
  matchScore?: number; // UI property for search matching
  matchReason?: string;
  caseRecordId?: string;
  updates?: { 
    timestamp: number; 
    content: string;
    media?: UpdateMedia[];
  }[];
  remindCount?: number;
}

export enum ViewState {
  HOME = 'HOME',
  CHAT_CONSULT = 'CHAT_CONSULT',
  PROFILE = 'PROFILE',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  type?: 'text' | 'intake-card'; // New type for form
  text: string;
  imageUri?: string;
  videoUri?: string; // Support video display in chat
  isTyping?: boolean;
}

export interface Category {
  id: string;
  label: string;
  value: string | null;
  subCategories: string[];
}

export interface CaseRecord {
  id: string;
  timestamp: number;
  symptom: string;
  mediaUri?: string;
  diagnosis?: string;
  aiGenerated?: boolean; // Flag to show if AI created this
  chatHistory?: ChatMessage[];
}

export interface PetProfile {
  id: string;
  type: string;
  breed: string;
  name: string;
  gender?: '男生' | '女生' | '未知'; // Updated to Boy/Girl
  birthDate?: number; // Timestamp for auto age calculation
  age: string; // Fallback display string or manually entered
  description: string; // Basic bio or note
  mediaUri?: string; // Avatar or identification photo
  records: CaseRecord[]; // Medical history
}

export interface UserProfile {
  name: string;
  avatar: string;
  joinYear: string;
}

export interface PetHospital {
  id: string;
  name: string;
  distance: string;
  rating: number;
  address: string;
  phone: string;
  openTime: string;
  tags: string[];
  imageUri: string;
}

// --- New Types for Messaging ---
export interface Message {
  id: string;
  senderId: string; // 'me' or 'other'
  text: string;
  timestamp: number;
}

export interface ChatSession {
  id: string; // unique conversation id (e.g. author name)
  partnerName: string;
  partnerAvatar: string;
  messages: Message[];
  unreadCount: number;
  lastUpdated: number;
}
