import React, { useState, useEffect } from 'react';
import { View, Text, Textarea, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { PlatformType } from '../../types';
import PlatformTabs from '../../components/PlatformTabs';
import DetectResultView from '../../components/DetectResult';
import { useDetectStore } from '../../store/useDetectStore';
import { useUserStore } from '../../store/useUserStore';
import { useWordBankStore } from '../../store/useWordBankStore';

const DetectPage: React.FC = () => {
  const { 
    currentPlatform, 
    inputText, 
    detectResults, 
    textSegments, 
    isDetecting, 
    hasDetected,
    setPlatform, 
    setInputText, 
    startDetect, 
    clearText 
  } = useDetectStore();
  
  const { 
    user, 
    dailyQuota, 
    initUser, 
    checkDailyQuota, 
    incrementUsage, 
    addPayment,
    addDetectRecord,
    getRemainingCount,
    isUnlimited
  } = useUserStore();
  
  const { platformConfigs, initWordBank } = useWordBankStore();
  const [showPayModal, setShowPayModal] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [remainingCount, setRemainingCount] = useState(0);

  useEffect(() => {
    initUser();
    initWordBank();
    setIsInitialized(true);
    console.log('[DetectPage] Initialized');
  }, []);

  useEffect(() => {
    if (isInitialized) {
      setRemainingCount(getRemainingCount());
    }
  }, [isInitialized, getRemainingCount, dailyQuota]);

  const handlePlatformChange = (platform: PlatformType) => {
    setPlatform(platform);
  };

  const handleTextChange = (e: any) => {
    setInputText(e.detail.value);
  };

  const handleClear = () => {
    clearText();
  };

  const handleDetect = async () => {
    if (!inputText || inputText.trim().length === 0) {
      Taro.showToast({ title: '请输入检测内容', icon: 'none' });
      return;
    }

    const hasQuota = checkDailyQuota();
    console.log('[DetectPage] Has quota:', hasQuota, 'Used:', dailyQuota.usedCount, '/', dailyQuota.freeLimit, 'Paid:', dailyQuota.paidCount);

    if (!hasQuota) {
      setShowPayModal(true);
      return;
    }

    doDetect();
  };

  const doDetect = () => {
    const result = startDetect();
    
    if (result.success) {
      const usageResult = incrementUsage();
      
      addDetectRecord({
        platform: currentPlatform,
        textLength: inputText.length,
        sensitiveCount: detectResults.length,
        sensitiveWords: detectResults.map(r => r.word),
        isPaid: usageResult.isPaid
      });

      setRemainingCount(getRemainingCount());
      console.log('[DetectPage] Detection completed. Found', detectResults.length, 'sensitive words.');
    }
  };

  const handlePay = async () => {
    setShowPayModal(false);
    const success = await addPayment(0.1, 1);
    if (success) {
      setTimeout(() => {
        setRemainingCount(getRemainingCount());
        Taro.showToast({ title: '支付成功，可继续检测', icon: 'success' });
        setTimeout(() => doDetect(), 500);
      }, 500);
    }
  };

  const handleCancelPay = () => {
    setShowPayModal(false);
  };

  const goToPayment = () => {
    Taro.navigateTo({ url: '/pages/payment/index' });
  };

  const isDisabled = !inputText || inputText.trim().length === 0 || isDetecting;

  if (!isInitialized) {
    return (
      <View className={styles.page}>
        <View className={styles.header}>
          <Text className={styles.title}>加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>违禁词检测</Text>
        <Text className={styles.subtitle}>多平台内容合规检测工具</Text>
      </View>

      <View style={{ padding: '0 32rpx', marginTop: '-40rpx' }}>
        <PlatformTabs
          platforms={platformConfigs}
          currentPlatform={currentPlatform}
          onChange={handlePlatformChange}
        />
      </View>

      <View className={styles.quotaBar}>
        <View className={styles.quotaInfo}>
          <View className={styles.quotaIcon}>
            <Text>🎯</Text>
          </View>
          <Text className={styles.quotaText}>
            今日可用次数：
            <Text className={styles.count}>
              {isUnlimited ? '∞' : remainingCount}
            </Text>
            {!isUnlimited && (
              <Text>
                （免费{dailyQuota.freeLimit}+付费{dailyQuota.paidCount}）
              </Text>
            )}
          </Text>
        </View>
        <Button className={styles.payBtn} onClick={goToPayment}>
          <Text className={styles.payBtnText}>购买次数</Text>
        </Button>
      </View>

      <View className={styles.inputCard}>
        <View className={styles.inputHeader}>
          <Text className={styles.inputTitle}>检测内容</Text>
          <Text className={styles.charCount}>{inputText.length} 字</Text>
        </View>
        <Textarea
          className={styles.textarea}
          placeholder="请输入或粘贴需要检测的文本内容，支持小红书、咸鱼、抖音、通用文章等多平台违禁词检测..."
          placeholderStyle="color: #c9cdd4"
          value={inputText}
          onInput={handleTextChange}
          maxlength={5000}
          autoHeight
        />
        <Text className={styles.tip}>
          提示：检测结果仅供参考，请结合平台最新规则综合判断
        </Text>
      </View>

      <View className={styles.buttonBar}>
        <Button
          className={classnames(styles.btnPrimary, isDisabled && styles.disabled)}
          disabled={isDisabled}
          loading={isDetecting}
          onClick={handleDetect}
        >
          <Text className={styles.btnPrimaryText}>
            {isDetecting ? '检测中...' : '开始检测'}
          </Text>
        </Button>
        <Button
          className={styles.btnSecondary}
          onClick={handleClear}
        >
          <Text className={styles.btnSecondaryText}>清空</Text>
        </Button>
      </View>

      {hasDetected && (
        <View className={styles.resultSection}>
          <DetectResultView
            segments={textSegments}
            results={detectResults}
          />
        </View>
      )}

      {showPayModal && (
        <View className={styles.payModal} onClick={handleCancelPay}>
          <View className={styles.payCard} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.payModalTitle}>今日免费次数已用完</Text>
            <Text className={styles.payModalDesc}>
              您今日已使用{dailyQuota.freeLimit}次免费检测，超出后每次检测仅需0.1元
            </Text>
            <View className={styles.priceBox}>
              <Text className={styles.priceLabel}>本次检测费用</Text>
              <Text className={styles.priceValue}>
                <Text className={styles.yuan}>¥</Text>0.10
              </Text>
            </View>
            <View className={styles.payButtons}>
              <Button className={styles.payCancelBtn} onClick={handleCancelPay}>
                <Text className={styles.payCancelText}>取消</Text>
              </Button>
              <Button className={styles.payConfirmBtn} onClick={handlePay}>
                <Text className={styles.payConfirmText}>立即支付</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default DetectPage;
