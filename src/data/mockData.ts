import { UserInfo, DetectRecord, PaymentRecord, UserWord, StatisticsData, PlatformType } from '../types';
import { platforms } from './forbiddenWords';
import { formatDate, getRecentDays, getTodayStr } from '../utils/date';

const generateId = () => Math.random().toString(36).substring(2, 11);

export const mockCurrentUser: UserInfo = {
  id: 'user_001',
  nickname: '检测达人',
  phone: '138****8888',
  isAdmin: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  totalDetects: 156,
  totalPayments: 12.5
};

export const mockUsers: UserInfo[] = [
  mockCurrentUser,
  {
    id: 'user_002',
    nickname: '小红书博主',
    phone: '139****6666',
    isAdmin: false,
    createdAt: '2024-02-15T10:30:00.000Z',
    totalDetects: 89,
    totalPayments: 3.2
  },
  {
    id: 'user_003',
    nickname: '咸鱼卖家',
    phone: '137****5555',
    isAdmin: false,
    createdAt: '2024-03-20T14:20:00.000Z',
    totalDetects: 67,
    totalPayments: 0
  },
  {
    id: 'user_004',
    nickname: '抖音运营',
    phone: '136****4444',
    isAdmin: false,
    createdAt: '2024-04-10T09:15:00.000Z',
    totalDetects: 234,
    totalPayments: 25.8
  },
  {
    id: 'user_005',
    nickname: '自媒体人',
    phone: '135****3333',
    isAdmin: false,
    createdAt: '2024-05-05T16:45:00.000Z',
    totalDetects: 45,
    totalPayments: 0
  },
  {
    id: 'user_006',
    nickname: '文案编辑',
    phone: '134****2222',
    isAdmin: false,
    createdAt: '2024-06-01T11:00:00.000Z',
    totalDetects: 178,
    totalPayments: 8.5
  },
  {
    id: 'user_007',
    nickname: '电商运营',
    phone: '133****1111',
    isAdmin: false,
    createdAt: '2024-07-12T08:30:00.000Z',
    totalDetects: 92,
    totalPayments: 1.5
  },
  {
    id: 'user_008',
    nickname: '内容创作者',
    phone: '132****9999',
    isAdmin: false,
    createdAt: '2024-08-25T13:20:00.000Z',
    totalDetects: 56,
    totalPayments: 0
  }
];

export const mockDetectRecords: DetectRecord[] = Array.from({ length: 30 }, (_, i) => {
  const platformIndex = i % 4;
  const platformsArr: PlatformType[] = ['xhs', 'xianyu', 'douyin', 'general'];
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * 30));
  
  const sensitiveCount = Math.floor(Math.random() * 8);
  const sensitiveWords = sensitiveCount > 0 
    ? ['最', '第一', '100%', '特效', '根治', '微信', '秒杀', '减肥'].slice(0, sensitiveCount)
    : [];
  
  return {
    id: 'record_' + generateId(),
    userId: mockUsers[i % mockUsers.length].id,
    platform: platformsArr[platformIndex],
    textLength: Math.floor(Math.random() * 500) + 50,
    sensitiveCount,
    sensitiveWords,
    createdAt: date.toISOString(),
    isPaid: i > 3 && Math.random() > 0.7
  };
}).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const mockPayments: PaymentRecord[] = [
  {
    id: 'pay_001',
    userId: 'user_001',
    amount: 0.1,
    status: 'success',
    createdAt: '2024-09-01T10:30:00.000Z',
    paidAt: '2024-09-01T10:30:05.000Z'
  },
  {
    id: 'pay_002',
    userId: 'user_001',
    amount: 0.1,
    status: 'success',
    createdAt: '2024-09-02T14:20:00.000Z',
    paidAt: '2024-09-02T14:20:03.000Z'
  },
  {
    id: 'pay_003',
    userId: 'user_004',
    amount: 0.5,
    status: 'success',
    createdAt: '2024-09-03T09:15:00.000Z',
    paidAt: '2024-09-03T09:15:10.000Z'
  }
];

export const mockUserWords: UserWord[] = [
  {
    id: 'uw_001',
    word: '自定义敏感词1',
    platform: 'xhs',
    createdAt: '2024-08-15T10:00:00.000Z'
  },
  {
    id: 'uw_002',
    word: '自定义敏感词2',
    platform: 'general',
    createdAt: '2024-08-20T14:30:00.000Z'
  },
  {
    id: 'uw_003',
    word: '测试违禁词',
    platform: 'douyin',
    createdAt: '2024-09-01T16:45:00.000Z'
  }
];

export const mockStatistics: StatisticsData = {
  totalUsers: 1256,
  totalDetects: 8945,
  totalSensitive: 2341,
  totalPayments: 1256.8,
  todayDetects: 156,
  platformStats: platforms.map(p => {
    const counts = { xhs: 3567, xianyu: 1823, douyin: 2456, general: 1099 };
    const count = counts[p.id] || 0;
    return {
      platform: p.id,
      count,
      percentage: Math.round((count / 8945) * 100)
    };
  }),
  dailyStats: getRecentDays(7).map((date, i) => ({
    date,
    count: [120, 145, 132, 168, 198, 175, 156][i]
  })),
  categoryStats: [
    { category: '极限词', count: 1245 },
    { category: '医疗词', count: 456 },
    { category: '导流词', count: 321 },
    { category: '违规词', count: 198 },
    { category: '敏感词', count: 121 }
  ]
};

export const mockDailyQuota = {
  date: getTodayStr(),
  usedCount: 1,
  freeLimit: 3,
  paidCount: 0
};
