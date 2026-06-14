import { create } from 'zustand';
import Taro from '@tarojs/taro';
import { UserWord, PlatformType, ForbiddenWord, PlatformConfig } from '../types';
import { storage } from '../utils/storage';
import { platforms, getWordsByPlatform } from '../data/forbiddenWords';
import { mockUserWords } from '../data/mockData';

interface WordBankState {
  systemWords: Record<string, ForbiddenWord[]>;
  userWords: UserWord[];
  platformConfigs: PlatformConfig[];
  isInitialized: boolean;
  
  initWordBank: () => void;
  addUserWord: (word: string, platform: PlatformType) => boolean;
  removeUserWord: (id: string) => boolean;
  clearUserWords: (platform?: PlatformType) => void;
  getUserWordsByPlatform: (platform: PlatformType) => UserWord[];
  togglePlatform: (platformId: string) => void;
  addSystemWord: (word: Omit<ForbiddenWord, 'id' | 'createdAt'>) => void;
  updateSystemWord: (id: string, updates: Partial<ForbiddenWord>) => void;
  removeSystemWord: (id: string) => void;
}

export const useWordBankStore = create<WordBankState>((set, get) => ({
  systemWords: {},
  userWords: [],
  platformConfigs: platforms,
  isInitialized: false,

  initWordBank: () => {
    const savedUserWords = storage.get<UserWord[]>('user_words', []);
    const savedPlatforms = storage.get<PlatformConfig[]>('platform_configs');
    
    const systemWords: Record<string, ForbiddenWord[]> = {};
    platforms.forEach(p => {
      systemWords[p.id] = getWordsByPlatform(p.id);
    });
    
    set({
      systemWords,
      userWords: savedUserWords?.length ? savedUserWords : mockUserWords,
      platformConfigs: savedPlatforms || platforms,
      isInitialized: true
    });
    
    console.log('[WordBankStore] Initialized with', 
      Object.values(systemWords).reduce((sum, arr) => sum + arr.length, 0), 
      'system words and', 
      savedUserWords?.length || 0, 
      'user words'
    );
  },

  addUserWord: (word: string, platform: PlatformType): boolean => {
    const { userWords } = get();
    
    const exists = userWords.some(uw => uw.word === word && uw.platform === platform);
    if (exists) {
      Taro.showToast({ title: '该词已存在', icon: 'none' });
      return false;
    }
    
    if (!word.trim()) {
      Taro.showToast({ title: '请输入敏感词', icon: 'none' });
      return false;
    }
    
    const newWord: UserWord = {
      id: 'uw_' + Math.random().toString(36).substring(2, 11),
      word: word.trim(),
      platform,
      createdAt: new Date().toISOString()
    };
    
    const newWords = [newWord, ...userWords];
    set({ userWords: newWords });
    storage.set('user_words', newWords);
    
    Taro.showToast({ title: '添加成功', icon: 'success' });
    console.log('[WordBankStore] User word added:', newWord);
    return true;
  },

  removeUserWord: (id: string): boolean => {
    const { userWords } = get();
    const newWords = userWords.filter(uw => uw.id !== id);
    
    set({ userWords: newWords });
    storage.set('user_words', newWords);
    
    Taro.showToast({ title: '删除成功', icon: 'success' });
    console.log('[WordBankStore] User word removed:', id);
    return true;
  },

  clearUserWords: (platform?: PlatformType) => {
    const { userWords } = get();
    const newWords = platform 
      ? userWords.filter(uw => uw.platform !== platform)
      : [];
    
    set({ userWords: newWords });
    storage.set('user_words', newWords);
    
    Taro.showToast({ title: '已清空', icon: 'success' });
    console.log('[WordBankStore] User words cleared for platform:', platform || 'all');
  },

  getUserWordsByPlatform: (platform: PlatformType): UserWord[] => {
    const { userWords } = get();
    return userWords.filter(uw => uw.platform === platform);
  },

  togglePlatform: (platformId: string) => {
    const { platformConfigs } = get();
    const newConfigs = platformConfigs.map(p => 
      p.id === platformId ? { ...p, enabled: !p.enabled } : p
    );
    
    set({ platformConfigs: newConfigs });
    storage.set('platform_configs', newConfigs);
    
    const platform = newConfigs.find(p => p.id === platformId);
    Taro.showToast({ 
      title: `${platform?.name}已${platform?.enabled ? '启用' : '禁用'}`, 
      icon: 'none' 
    });
    console.log('[WordBankStore] Platform toggled:', platformId, '->', platform?.enabled);
  },

  addSystemWord: (wordData) => {
    const { systemWords } = get();
    const platformWords = systemWords[wordData.platform] || [];
    
    const newWord: ForbiddenWord = {
      ...wordData,
      id: 'sw_' + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString()
    };
    
    const newSystemWords = {
      ...systemWords,
      [wordData.platform]: [...platformWords, newWord]
    };
    
    set({ systemWords: newSystemWords });
    Taro.showToast({ title: '添加成功', icon: 'success' });
    console.log('[WordBankStore] System word added:', newWord);
  },

  updateSystemWord: (id: string, updates) => {
    const { systemWords } = get();
    const newSystemWords = { ...systemWords };
    
    Object.keys(newSystemWords).forEach(platform => {
      newSystemWords[platform] = newSystemWords[platform].map(w =>
        w.id === id ? { ...w, ...updates } : w
      );
    });
    
    set({ systemWords: newSystemWords });
    Taro.showToast({ title: '更新成功', icon: 'success' });
    console.log('[WordBankStore] System word updated:', id, updates);
  },

  removeSystemWord: (id: string) => {
    const { systemWords } = get();
    const newSystemWords = { ...systemWords };
    
    Object.keys(newSystemWords).forEach(platform => {
      newSystemWords[platform] = newSystemWords[platform].filter(w => w.id !== id);
    });
    
    set({ systemWords: newSystemWords });
    Taro.showToast({ title: '删除成功', icon: 'success' });
    console.log('[WordBankStore] System word removed:', id);
  }
}));
