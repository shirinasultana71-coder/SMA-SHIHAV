export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    tenantId: string;
    providerInfo: {
      providerId: string;
      displayName: string;
      email: string;
      photoUrl: string;
    }[];
  }
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'user';
  createdAt: number;
}

export interface Match {
  id: string;
  title: string;
  password?: string;
  status: 'pending' | 'active' | 'completed';
  players: string[];
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  isAdmin: boolean;
}

export interface AppConfig {
  sliderImages: string[];
  developerInfo: {
    name: string;
    description: string;
    image: string;
  };
}

export interface GameState {
  board: number[][]; // Simplified for now
  turn: number;
  players: {
    id: string;
    color: string;
    positions: number[];
  }[];
  lastRoll: number;
  status: 'waiting' | 'playing' | 'finished';
}
