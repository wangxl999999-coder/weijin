import { create } from 'zustand';
import { PlatformType, DetectResult, TextSegment } from '../types';
import { detectForbiddenWords, buildTextSegments } from '../utils/detect';

interface DetectState {
  currentPlatform: PlatformType;
  inputText: string;
  detectResults: DetectResult[];
  textSegments: TextSegment[];
  isDetecting: boolean;
  hasDetected: boolean;
  
  setPlatform: (platform: PlatformType) => void;
  setInputText: (text: string) => void;
  startDetect: () => { success: boolean; needPayment?: boolean };
  clearText: () => void;
  reset: () => void;
}

export const useDetectStore = create<DetectState>((set, get) => ({
  currentPlatform: 'xhs',
  inputText: '',
  detectResults: [],
  textSegments: [],
  isDetecting: false,
  hasDetected: false,

  setPlatform: (platform: PlatformType) => {
    set({ currentPlatform: platform });
    console.log('[DetectStore] Platform changed to:', platform);
  },

  setInputText: (text: string) => {
    set({ inputText: text });
  },

  startDetect: () => {
    const { inputText, currentPlatform } = get();
    
    if (!inputText || inputText.trim().length === 0) {
      return { success: false };
    }
    
    set({ isDetecting: true });
    
    try {
      const results = detectForbiddenWords(inputText, currentPlatform);
      const segments = buildTextSegments(inputText, results);
      
      set({
        detectResults: results,
        textSegments: segments,
        isDetecting: false,
        hasDetected: true
      });
      
      console.log('[DetectStore] Detection complete. Found', results.length, 'sensitive words.');
      return { success: true };
    } catch (error) {
      console.error('[DetectStore] Detection failed:', error);
      set({ isDetecting: false });
      return { success: false };
    }
  },

  clearText: () => {
    set({
      inputText: '',
      detectResults: [],
      textSegments: [],
      hasDetected: false
    });
    console.log('[DetectStore] Text cleared');
  },

  reset: () => {
    set({
      currentPlatform: 'xhs',
      inputText: '',
      detectResults: [],
      textSegments: [],
      isDetecting: false,
      hasDetected: false
    });
  }
}));
