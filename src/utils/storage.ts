import Taro from '@tarojs/taro';

const PREFIX = 'forbidden_detect_';

export const storage = {
  get: <T>(key: string, defaultValue?: T): T | null => {
    try {
      const fullKey = PREFIX + key;
      const value = Taro.getStorageSync(fullKey);
      if (value === '' || value === null || value === undefined) {
        return defaultValue ?? null;
      }
      return typeof value === 'string' ? JSON.parse(value) : value;
    } catch (error) {
      console.error('[Storage] get error:', error);
      return defaultValue ?? null;
    }
  },

  set: (key: string, value: any): boolean => {
    try {
      const fullKey = PREFIX + key;
      Taro.setStorageSync(fullKey, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('[Storage] set error:', error);
      return false;
    }
  },

  remove: (key: string): boolean => {
    try {
      const fullKey = PREFIX + key;
      Taro.removeStorageSync(fullKey);
      return true;
    } catch (error) {
      console.error('[Storage] remove error:', error);
      return false;
    }
  },

  clear: (): boolean => {
    try {
      const info = Taro.getStorageInfoSync();
      info.keys.forEach(key => {
        if (key.startsWith(PREFIX)) {
          Taro.removeStorageSync(key);
        }
      });
      return true;
    } catch (error) {
      console.error('[Storage] clear error:', error);
      return false;
    }
  }
};

export default storage;
