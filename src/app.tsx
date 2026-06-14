import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import './app.scss';
import { useUserStore } from './store/useUserStore';
import { useWordBankStore } from './store/useWordBankStore';

function App(props) {
  const { initUser, resetDailyQuotaIfNeeded } = useUserStore();
  const { initWordBank } = useWordBankStore();

  useEffect(() => {
    console.log('[App] Initializing...');
    initUser();
    initWordBank();
  }, []);

  useDidShow(() => {
    console.log('[App] App showed');
    resetDailyQuotaIfNeeded();
  });

  useDidHide(() => {
    console.log('[App] App hidden');
  });

  return props.children;
}

export default App;
