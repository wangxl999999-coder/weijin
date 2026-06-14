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
  isUnlimited: boolean;
  unlimitedExpireAt?: string;
  
  initUser: () => void;
  checkDailyQuota: () => boolean;
  incrementUsage: () => { success: boolean; isPaid: boolean };
  addPayment: (amount: number, packageCount: number) => Promise<boolean>;
  addDetectRecord: (recordData: Omit<DetectRecord, 'id' | 'userId' | 'createdAt'>) => void;
  resetDailyQuotaIfNeeded: () => void;
  getRemainingCount: () => number;
}

const STORAGE_KEYS = {
  USER: 'current_user',
  QUOTA: 'daily_quota',
  RECORDS: 'detect_records',
  PAYMENTS: 'payment_records',
  UNLIMITED: 'unlimited_data'
};

interface UnlimitedData {
  isUnlimited: boolean;
  expireAt?: string;
}

const checkUnlimitedValid = (expireAt?: string): boolean => {
  if (!expireAt) return false;
  return new Date(expireAt).getTime() > Date.now();
};

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  dailyQuota: mockDailyQuota,
  detectRecords: mockDetectRecords,
  paymentRecords: mockPayments,
  isInitialized: false,
  isUnlimited: false,
  unlimitedExpireAt: undefined,

  initUser: () => {
    const savedUser = storage.get<UserInfo>(STORAGE_KEYS.USER);
    const savedQuota = storage.get<UserDailyQuota>(STORAGE_KEYS.QUOTA);
    const savedRecords = storage.get<DetectRecord[]>(STORAGE_KEYS.RECORDS, []);
    const savedPayments = storage.get<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS, []);
    const savedUnlimited = storage.get<UnlimitedData>(STORAGE_KEYS.UNLIMITED);
    
    const today = getTodayStr();
    let quota = savedQuota || mockDailyQuota;
    
    if (!savedQuota || quota.date !== today) {
      quota = {
        date: today,
        usedCount: 0,
        freeLimit: 3,
        paidCount: quota.paidCount || 0
      };
      storage.set(STORAGE_KEYS.QUOTA, quota);
    }
    
    if (quota.paidCount === undefined) {
      quota.paidCount = 0;
    }
    
    const isUnlimitedValid = savedUnlimited?.isUnlimited && checkUnlimitedValid(savedUnlimited.expireAt);
    
    set({
      user: savedUser || mockCurrentUser,
      dailyQuota: quota,
      detectRecords: savedRecords?.length ? savedRecords : mockDetectRecords,
      paymentRecords: savedPayments?.length ? savedPayments : mockPayments,
      isUnlimited: isUnlimitedValid,
      unlimitedExpireAt: isUnlimitedValid ? savedUnlimited?.expireAt : undefined,
      isInitialized: true
    });
    
    console.log('[UserStore] Initialized. quota:', quota, 'isUnlimited:', isUnlimitedValid);
  },

  checkDailyQuota: (): boolean => {
    get().resetDailyQuotaIfNeeded();
    const { dailyQuota, isUnlimited } = get();
    
    if (isUnlimited) {
      console.log('[UserStore] Unlimited membership, pass check');
      return true;
    }
    
    const totalUsed = dailyQuota.usedCount;
    const totalAvailable = dailyQuota.freeLimit + dailyQuota.paidCount;
    const hasQuota = totalUsed < totalAvailable;
    
    console.log('[UserStore] Check quota:', totalUsed, '/', totalAvailable, '(free:', dailyQuota.freeLimit, '+ paid:', dailyQuota.paidCount, ') ->', hasQuota);
    return hasQuota;
  },

  incrementUsage: (): { success: boolean; isPaid: boolean } => {
    const { dailyQuota, isUnlimited } = get();
    
    if (isUnlimited) {
      console.log('[UserStore] Unlimited membership, free increment');
      return { success: true, isPaid: false };
    }
    
    const totalAvailable = dailyQuota.freeLimit + dailyQuota.paidCount;
    if (dailyQuota.usedCount >= totalAvailable) {
      console.log('[UserStore] Quota exceeded');
      return { success: false, isPaid: false };
    }
    
    const wasUsingFree = dailyQuota.usedCount < dailyQuota.freeLimit;
    let newPaidCount = dailyQuota.paidCount;
    let isPaid = false;
    
    if (!wasUsingFree) {
      newPaidCount = Math.max(0, dailyQuota.paidCount - 1);
      isPaid = true;
    }
    
    const newQuota = {
      ...dailyQuota,
      usedCount: dailyQuota.usedCount + 1,
      paidCount: newPaidCount
    };
    
    set({ dailyQuota: newQuota });
    storage.set(STORAGE_KEYS.QUOTA, newQuota);
    
    console.log('[UserStore] Increment usage:', newQuota.usedCount, '/', newQuota.freeLimit + newQuota.paidCount, 'isPaid:', isPaid);
    return { success: true, isPaid };
  },

  addPayment: async (amount: number, packageCount: number): Promise<boolean> => {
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
      
      let newQuota = { ...dailyQuota };
      let newIsUnlimited = get().isUnlimited;
      let newUnlimitedExpireAt = get().unlimitedExpireAt;
      
      if (packageCount === -1) {
        const now = new Date();
        const expireAt = new Date(now);
        
        if (amount >= 90) {
          expireAt.setFullYear(expireAt.getFullYear() + 1);
        } else {
          expireAt.setMonth(expireAt.getMonth() + 1);
        }
        
        newIsUnlimited = true;
        newUnlimitedExpireAt = expireAt.toISOString();
        
        storage.set(STORAGE_KEYS.UNLIMITED, {
          isUnlimited: true,
          expireAt: newUnlimitedExpireAt
        });
        
        console.log('[UserStore] Unlimited membership activated until:', newUnlimitedExpireAt);
      } else {
        newQuota = {
          ...dailyQuota,
          paidCount: dailyQuota.paidCount + packageCount
        };
        storage.set(STORAGE_KEYS.QUOTA, newQuota);
        console.log('[UserStore] Paid count increased to:', newQuota.paidCount);
      }
      
      set({
        paymentRecords: newPayments,
        user: updatedUser,
        dailyQuota: newQuota,
        isUnlimited: newIsUnlimited,
        unlimitedExpireAt: newUnlimitedExpireAt
      });
      
      storage.set(STORAGE_KEYS.PAYMENTS, newPayments);
      storage.set(STORAGE_KEYS.USER, updatedUser);
      
      Taro.hideLoading();
      Taro.showToast({ title: '支付成功', icon: 'success', duration: 1500 });
      
      console.log('[UserStore] Payment successful. amount:', amount, 'packageCount:', packageCount);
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
    
    storage.set(STORAGE_KEYS.RECORDS, newRecords);
    storage.set(STORAGE_KEYS.USER, updatedUser);
    
    console.log('[UserStore] Detect record added:', record);
  },

  resetDailyQuotaIfNeeded: () => {
    const { dailyQuota, isUnlimited, unlimitedExpireAt } = get();
    const today = getTodayStr();
    
    if (dailyQuota.date !== today) {
      const newQuota = {
        date: today,
        usedCount: 0,
        freeLimit: 3,
        paidCount: dailyQuota.paidCount || 0
      };
      set({ dailyQuota: newQuota });
      storage.set(STORAGE_KEYS.QUOTA, newQuota);
      console.log('[UserStore] Daily quota reset for new day. paidCount carried over:', newQuota.paidCount);
    }
    
    if (isUnlimited && !checkUnlimitedValid(unlimitedExpireAt)) {
      set({
        isUnlimited: false,
        unlimitedExpireAt: undefined
      });
      storage.remove(STORAGE_KEYS.UNLIMITED);
      console.log('[UserStore] Unlimited membership expired');
    }
  },

  getRemainingCount: (): number => {
    const { dailyQuota, isUnlimited } = get();
    
    if (isUnlimited) {
      return 99999;
    }
    
    const total = dailyQuota.freeLimit + dailyQuota.paidCount - dailyQuota.usedCount;
    return Math.max(0, total);
  }
}));
