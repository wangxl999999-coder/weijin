export type PlatformType = 'xhs' | 'xianyu' | 'douyin' | 'general';

export interface PlatformConfig {
  id: PlatformType;
  name: string;
  color: string;
  enabled: boolean;
  description: string;
}

export interface ForbiddenWord {
  id: string;
  word: string;
  platform: PlatformType;
  category: string;
  level: 'high' | 'medium' | 'low';
  description: string;
  createdAt: string;
}

export interface UserWord {
  id: string;
  word: string;
  platform: PlatformType;
  createdAt: string;
}

export interface DetectResult {
  word: string;
  startIndex: number;
  endIndex: number;
  level: 'high' | 'medium' | 'low';
  platform: PlatformType;
  category: string;
  description: string;
}

export interface TextSegment {
  text: string;
  isSensitive: boolean;
  sensitiveInfo?: DetectResult;
}

export interface UserInfo {
  id: string;
  nickname: string;
  avatar?: string;
  phone?: string;
  isAdmin: boolean;
  createdAt: string;
  totalDetects: number;
  totalPayments: number;
}

export interface DetectRecord {
  id: string;
  userId: string;
  platform: PlatformType;
  textLength: number;
  sensitiveCount: number;
  sensitiveWords: string[];
  createdAt: string;
  isPaid: boolean;
}

export interface UserDailyQuota {
  date: string;
  usedCount: number;
  freeLimit: number;
  paidCount: number;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  amount: number;
  status: 'pending' | 'success' | 'failed';
  createdAt: string;
  paidAt?: string;
}

export interface StatisticsData {
  totalUsers: number;
  totalDetects: number;
  totalSensitive: number;
  totalPayments: number;
  todayDetects: number;
  platformStats: {
    platform: PlatformType;
    count: number;
    percentage: number;
  }[];
  dailyStats: {
    date: string;
    count: number;
  }[];
  categoryStats: {
    category: string;
    count: number;
  }[];
}
