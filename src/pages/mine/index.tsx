import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import { PlatformType, DetectRecord } from '../../types';
import { useUserStore } from '../../store/useUserStore';
import { useWordBankStore } from '../../store/useWordBankStore';
import { platforms } from '../../data/forbiddenWords';
import { formatDate } from '../../utils/date';

const platformColors: Record<PlatformType, string> = {
  xhs: '#ff2442',
  xianyu: '#ffaa00',
  douyin: '#000000',
  general: '#165dff'
};

const menuItems = [
  {
    icon: '📊',
    iconBg: '#e8ffea',
    iconColor: '#00b42a',
    title: '检测记录',
    desc: '查看历史检测记录'
  },
  {
    icon: '💰',
    iconBg: '#fff7e8',
    iconColor: '#ff7d00',
    title: '支付记录',
    desc: '查看消费明细'
  },
  {
    icon: '📚',
    iconBg: '#f0f5ff',
    iconColor: '#165dff',
    title: '词库管理',
    desc: '管理自定义违禁词'
  },
  {
    icon: '⚙️',
    iconBg: '#f5f6f7',
    iconColor: '#4e5969',
    title: '设置',
    desc: '应用设置'
  }
];

const MinePage: React.FC = () => {
  const {
    user,
    dailyQuota,
    detectRecords,
    paymentRecords,
    initUser,
    getRemainingCount,
    isUnlimited,
    unlimitedExpireAt
  } = useUserStore();

  const { initWordBank } = useWordBankStore();
  const [isInitialized, setIsInitialized] = useState(false);
  const [activeTab, setActiveTab] = useState<'records' | 'payments'>('records');
  const [remainingCount, setRemainingCount] = useState(0);

  const loadData = () => {
    initUser();
    initWordBank();
    if (isInitialized) {
      setRemainingCount(getRemainingCount());
    }
  };

  useEffect(() => {
    initUser();
    initWordBank();
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      setRemainingCount(getRemainingCount());
    }
  }, [isInitialized, getRemainingCount, dailyQuota]);

  useDidShow(() => {
    console.log('[MinePage] useDidShow - refreshing data');
    loadData();
  });

  const goToPayment = () => {
    Taro.navigateTo({ url: '/pages/payment/index' });
  };

  const goToAdmin = () => {
    Taro.switchTab({ url: '/pages/admin/index' });
  };

  const getPlatformName = (platform: PlatformType) => {
    const p = platforms.find(pl => pl.id === platform);
    return p?.name || platform;
  };

  const userRecords = detectRecords.filter(r => r.userId === user?.id).slice(0, 10);
  const userPayments = paymentRecords.filter(p => p.userId === user?.id).slice(0, 10);

  const totalLimit = dailyQuota.freeLimit + dailyQuota.paidCount;
  const usagePercent = isUnlimited
    ? 0
    : Math.min(100, totalLimit > 0 ? (dailyQuota.usedCount / totalLimit) * 100 : 0);

  if (!isInitialized || !user) {
    return (
      <View className={styles.page}>
        <View className={styles.header}>
          <Text className={styles.nickname}>加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.userSection}>
          <View className={styles.avatar}>
            <Text>👤</Text>
          </View>
          <View className={styles.userInfo}>
            <Text className={styles.nickname}>{user.nickname}</Text>
            <Text className={styles.phone}>{user.phone}</Text>
            {user.isAdmin && (
              <View className={styles.adminTag}>
                <Text>管理员</Text>
              </View>
            )}
            {isUnlimited && (
              <View style={[styles.adminTag, { marginTop: 4, background: '#f0f5ff', color: '#722ed1' }]}>
                <Text>
                  🎫 无限会员（{unlimitedExpireAt ? formatDate(unlimitedExpireAt, 'YYYY-MM-DD') : ''} 到期）
                </Text>
              </View>
            )}
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statCol}>
            <Text className={styles.statValue}>{user.totalDetects}</Text>
            <Text className={styles.statLabel}>检测次数</Text>
          </View>
          <View className={styles.statCol}>
            <Text className={styles.statValue}>¥{user.totalPayments.toFixed(2)}</Text>
            <Text className={styles.statLabel}>累计消费</Text>
          </View>
          <View className={styles.statCol}>
            <Text className={styles.statValue}>
              {isUnlimited ? '∞' : remainingCount}
            </Text>
            <Text className={styles.statLabel}>今日可用</Text>
          </View>
        </View>
      </View>

      <View className={styles.quotaSection}>
        <Text className={styles.quotaTitle}>今日检测配额</Text>
        {!isUnlimited ? (
          <>
            <View className={styles.quotaProgress}>
              <View
                className={styles.quotaBar}
                style={{ width: `${usagePercent}%` }}
              />
            </View>
            <View className={styles.quotaText}>
              <Text>
                已使用 {dailyQuota.usedCount} / {totalLimit} 次
                {dailyQuota.paidCount > 0 && (
                  <Text style={{ color: '#722ed1', fontSize: 20 }}>
                    （免费{dailyQuota.freeLimit}+付费{dailyQuota.paidCount}）
                  </Text>
                )}
              </Text>
              <Text>剩余 {remainingCount} 次</Text>
            </View>
          </>
        ) : (
          <View style={{ padding: 16, background: '#f9f0ff', borderRadius: 12, marginBottom: 16 }}>
            <Text style={{ fontSize: 26, color: '#722ed1', fontWeight: 500 }}>
              🎉 无限畅享中，每日不限次检测！
            </Text>
          </View>
        )}
        <Button className={styles.payBtn} onClick={goToPayment}>
          <Text className={styles.payBtnText}>
            {isUnlimited ? '续费/升级套餐' : '购买检测次数'}
          </Text>
        </Button>
      </View>

      {user.isAdmin && (
        <View className={styles.menuSection} style={{ marginTop: 24 }}>
          <View className={styles.menuItem} onClick={goToAdmin}>
            <View
              className={styles.menuIcon}
              style={{ backgroundColor: '#f0f5ff' }}
            >
              <Text style={{ color: '#165dff' }}>🛡️</Text>
            </View>
            <View className={styles.menuContent}>
              <Text className={styles.menuTitle}>管理后台</Text>
              <Text className={styles.menuDesc}>用户管理、平台配置、数据分析</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        </View>
      )}

      <View className={styles.menuSection}>
        {menuItems.map((item, index) => (
          <View key={index} className={styles.menuItem}>
            <View
              className={styles.menuIcon}
              style={{ backgroundColor: item.iconBg }}
            >
              <Text style={{ color: item.iconColor }}>{item.icon}</Text>
            </View>
            <View className={styles.menuContent}>
              <Text className={styles.menuTitle}>{item.title}</Text>
              <Text className={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>

      <View className={styles.recordSection}>
        <Text className={styles.sectionTitle}>最近记录</Text>

        <View style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <View
            style={{
              padding: '8rpx 24rpx',
              borderRadius: 24,
              background: activeTab === 'records' ? '#165dff' : '#fff',
              color: activeTab === 'records' ? '#fff' : '#4e5969'
            }}
            onClick={() => setActiveTab('records')}
          >
            <Text style={{ fontSize: 24 }}>检测记录</Text>
          </View>
          <View
            style={{
              padding: '8rpx 24rpx',
              borderRadius: 24,
              background: activeTab === 'payments' ? '#165dff' : '#fff',
              color: activeTab === 'payments' ? '#fff' : '#4e5969'
            }}
            onClick={() => setActiveTab('payments')}
          >
            <Text style={{ fontSize: 24 }}>支付记录</Text>
          </View>
        </View>

        <ScrollView scrollY style={{ maxHeight: 400 }}>
          {activeTab === 'records' ? (
            userRecords.length === 0 ? (
              <View style={{ padding: 60, textAlign: 'center' }}>
                <Text style={{ fontSize: 60, display: 'block', marginBottom: 16 }}>📝</Text>
                <Text style={{ fontSize: 24, color: '#86909c' }}>暂无检测记录</Text>
              </View>
            ) : (
              userRecords.map((record: DetectRecord) => (
                <View key={record.id} className={styles.recordCard}>
                  <View className={styles.recordHeader}>
                    <View
                      className={styles.recordPlatform}
                      style={{
                        backgroundColor: platformColors[record.platform] + '15',
                        color: platformColors[record.platform]
                      }}
                    >
                      <Text>{getPlatformName(record.platform)}</Text>
                    </View>
                    {record.isPaid && (
                      <View className={styles.paidTag}>
                        <Text>已付费</Text>
                      </View>
                    )}
                  </View>
                  <View className={styles.recordStats}>
                    <Text className={styles.recordStat}>{record.textLength} 字</Text>
                    <Text className={styles.recordStat}>
                      敏感词：<Text className={styles.recordSensitive}>{record.sensitiveCount} 个</Text>
                    </Text>
                  </View>
                  <Text className={styles.recordTime}>
                    {formatDate(record.createdAt, 'MM-DD HH:mm')}
                  </Text>
                </View>
              ))
            )
          ) : (
            userPayments.length === 0 ? (
              <View style={{ padding: 60, textAlign: 'center' }}>
                <Text style={{ fontSize: 60, display: 'block', marginBottom: 16 }}>💳</Text>
                <Text style={{ fontSize: 24, color: '#86909c' }}>暂无支付记录</Text>
              </View>
            ) : (
              userPayments.map((payment) => (
                <View key={payment.id} className={styles.recordCard}>
                  <View className={styles.recordHeader}>
                    <Text className={styles.menuTitle}>检测次数购买</Text>
                    <Text style={{ fontSize: 28, fontWeight: 600, color: '#ff7d00' }}>
                      +¥{payment.amount.toFixed(2)}
                    </Text>
                  </View>
                  <Text className={styles.recordTime}>
                    {payment.paidAt ? formatDate(payment.paidAt, 'MM-DD HH:mm') : ''}
                  </Text>
                </View>
              ))
            )
          )}
        </ScrollView>
      </View>
    </View>
  );
};

export default MinePage;
