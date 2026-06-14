import { create } from 'zustand';
import Taro from '@tarojs/taro';
import { UserInfo, UserDailyQuota, DetectRecord, PaymentRecord } from '../types';
import { storage } from '../utils/storage';
import { getTodayStr } from '../utils/date';
import { mockCurrentUser, mockDailyQuota, mockDetectRecords, mockPayments } from '../data/mockData';

interface UserState {
  user: UserInfo | null;
  dailyQuota: UserDailyQuota;
  detectRecords: DetectRecord[];
  paymentRecords: PaymentRecord[];
  isInitialized: boolean;
  
  initUser: () => void;
  checkDailyQuota: () => boolean;
  incrementUsage: () => boolean;
  addPayment: (amount: number) => Promise<boolean>;
  addDetectRecord: (record: Omit<DetectRecord, 'id' | 'userId' | 'createdAt'>) => void;
  resetDailyQuotaIfNeeded: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  dailyQuota: mockDailyQuota,
  detectRecords: mockDetectRecords,
  paymentRecords: mockPayments,
  isInitialized: false,

  initUser: () => {
    const savedUser = storage.get<UserInfo>('current_user');
    const savedQuota = storage.get<UserDailyQuota>('daily_quota');
    const savedRecords = storage.get<DetectRecord[]>('detect_records', []);
    const savedPayments = storage.get<PaymentRecord[]>('payment_records', []);
    
    const today = getTodayStr();
    let quota = savedQuota || mockDailyQuota;
    
    if (quota.date !== today) {
      quota = {
        date: today,
        usedCount: 0,
        freeLimit: 3
      };
      storage.set('daily_quota', quota);
    }
    
    set({
      user: savedUser || mockCurrentUser,
      dailyQuota: quota,
      detectRecords: savedRecords?.length ? savedRecords : mockDetectRecords,
      paymentRecords: savedPayments?.length ? savedPayments : mockPayments,
      isInitialized: true
    });
    
    console.log('[UserStore] Initialized with quota:', quota);
  },

  checkDailyQuota: (): boolean => {
    const { dailyQuota } = get();
    get().resetDailyQuotaIfNeeded();
    const { dailyQuota: currentQuota } = get();
    const hasQuota = currentQuota.usedCount < currentQuota.freeLimit;
    console.log('[UserStore] Check quota:', currentQuota.usedCount, '/', currentQuota.freeLimit, '->', hasQuota);
    return hasQuota;
  },

  incrementUsage: (): boolean => {
    const { dailyQuota } = get();
    
    if (dailyQuota.usedCount >= dailyQuota.freeLimit) {
      console.log('[UserStore] Quota exceeded');
      return false;
    }
    
    const newQuota = {
      ...dailyQuota,
      usedCount: dailyQuota.usedCount + 1
    };
    
    set({ dailyQuota: newQuota });
    storage.set('daily_quota', newQuota);
    
    console.log('[UserStore] Increment usage to:', newQuota.usedCount);
    return true;
  },

  addPayment: async (amount: number): Promise<boolean> => {
    try {
      const { user, paymentRecords, dailyQuota } = get();
      if (!user) return false;

      Taro.showLoading({ title: '支付中...' });
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const payment: PaymentRecord = {
        id: 'pay_' + Math.random().toString(36).substring(2, 11),
        userId: user.id,
        amount,
        status: 'success',
        createdAt: new Date().toISOString(),
        paidAt: new Date().toISOString()
      };
      
      const newPayments = [payment, ...paymentRecords];
      const updatedUser = {
        ...user,
        totalPayments: user.totalPayments + amount
      };
      
      const newQuota = {
        ...dailyQuota,
        usedCount: Math.max(0, dailyQuota.usedCount - 1)
      };
      
      set({
        paymentRecords: newPayments,
        user: updatedUser,
        dailyQuota: newQuota
      });
      
      storage.set('payment_records', newPayments);
      storage.set('current_user', updatedUser);
      storage.set('daily_quota', newQuota);
      
      Taro.hideLoading();
      Taro.showToast({ title: '支付成功', icon: 'success' });
      
      console.log('[UserStore] Payment successful:', amount);
      return true;
    } catch (error) {
      console.error('[UserStore] Payment failed:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '支付失败', icon: 'error' });
      return false;
    }
  },

  addDetectRecord: (recordData) => {
    const { user, detectRecords } = get();
    if (!user) return;
    
    const record: DetectRecord = {
      ...recordData,
      id: 'record_' + Math.random().toString(36).substring(2, 11),
      userId: user.id,
      createdAt: new Date().toISOString()
    };
    
    const newRecords = [record, ...detectRecords].slice(0, 100);
    const updatedUser = {
      ...user,
      totalDetects: user.totalDetects + 1
    };
    
    set({
      detectRecords: newRecords,
      user: updatedUser
    });
    
    storage.set('detect_records', newRecords);
    storage.set('current_user', updatedUser);
    
    console.log('[UserStore] Detect record added:', record);
  },

  resetDailyQuotaIfNeeded: () => {
    const { dailyQuota } = get();
    const today = getTodayStr();
    
    if (dailyQuota.date !== today) {
      const newQuota = {
        date: today,
        usedCount: 0,
        freeLimit: 3
      };
      set({ dailyQuota: newQuota });
      storage.set('daily_quota', newQuota);
      console.log('[UserStore] Daily quota reset for new day');
    }
  }
}));
