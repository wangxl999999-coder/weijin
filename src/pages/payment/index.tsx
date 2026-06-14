import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useUserStore } from '../../store/useUserStore';
import { formatDate } from '../../utils/date';

interface Package {
  id: string;
  name: string;
  count: number;
  price: number;
  originalPrice: number;
  desc: string;
  tag?: string;
}

interface PayMethod {
  id: string;
  name: string;
  icon: string;
  iconBg: string;
  desc: string;
}

const packages: Package[] = [
  {
    id: 'p1',
    name: '单次检测',
    count: 1,
    price: 0.1,
    originalPrice: 0.1,
    desc: '按需购买，用完即止',
    tag: '热销'
  },
  {
    id: 'p2',
    name: '10次检测包',
    count: 10,
    price: 0.9,
    originalPrice: 1.0,
    desc: '单条低至0.09元，立省0.1元'
  },
  {
    id: 'p3',
    name: '月卡无限',
    count: -1,
    price: 9.9,
    originalPrice: 30.0,
    desc: '30天内无限次检测，每日不限量',
    tag: '超值'
  },
  {
    id: 'p4',
    name: '年卡会员',
    count: -1,
    price: 99.0,
    originalPrice: 365.0,
    desc: '365天无限检测，单月仅需8.25元',
    tag: '推荐'
  }
];

const payMethods: PayMethod[] = [
  {
    id: 'wechat',
    name: '微信支付',
    icon: '💚',
    iconBg: '#e8ffea',
    desc: '安全便捷，推荐使用'
  },
  {
    id: 'alipay',
    name: '支付宝',
    icon: '💙',
    iconBg: '#e8f3ff',
    desc: '支付宝快速支付'
  }
];

const PaymentPage: React.FC = () => {
  const { user, paymentRecords, addPayment, initUser, getRemainingCount, isUnlimited } = useUserStore();
  const [selectedPackage, setSelectedPackage] = useState<string>('p1');
  const [selectedMethod, setSelectedMethod] = useState<string>('wechat');
  const [isPaying, setIsPaying] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [remainingCount, setRemainingCount] = useState(0);

  useEffect(() => {
    initUser();
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      setRemainingCount(getRemainingCount());
    }
  }, [isInitialized, getRemainingCount]);

  const currentPackage = packages.find(p => p.id === selectedPackage) || packages[0];

  const handleBack = () => {
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.switchTab({ url: '/pages/index/index' });
    }
  };

  const handlePay = async () => {
    if (isPaying || !currentPackage) return;

    setIsPaying(true);
    
    try {
      const success = await addPayment(currentPackage.price, currentPackage.count);
      if (success) {
        setRemainingCount(getRemainingCount());
        
        setTimeout(() => {
          if (currentPackage.id === 'p1') {
            const pages = Taro.getCurrentPages();
            if (pages.length > 1) {
              Taro.navigateBack();
            } else {
              Taro.switchTab({ url: '/pages/index/index' });
            }
          } else {
            Taro.switchTab({ url: '/pages/mine/index' });
          }
        }, 1500);
      }
    } catch (error) {
      console.error('[Payment] Pay error:', error);
      Taro.showToast({
        title: '支付失败，请重试',
        icon: 'error'
      });
    } finally {
      setIsPaying(false);
    }
  };

  const userPayments = paymentRecords.filter(p => p.userId === user?.id);

  if (!isInitialized || !user) {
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
        <View className={styles.headerRow}>
          <View className={styles.backBtn} onClick={handleBack}>
            <Text className={styles.backIcon}>←</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text className={styles.title}>购买检测次数</Text>
            <Text className={styles.subtitle}>超出免费次数后，每次检测仅需0.1元</Text>
          </View>
          <View style={{ width: 56 }} />
        </View>
      </View>

      <View className={styles.quotaInfo}>
        <Text className={styles.quotaValue}>
          {isUnlimited ? '∞' : remainingCount}
        </Text>
        <Text className={styles.quotaLabel}>
          {isUnlimited ? '无限使用中' : '今日可检测次数'}
        </Text>
        {!isUnlimited && (
          <Text className={styles.quotaHint}>
            （其中免费次数 + 付费购买次数）
          </Text>
        )}
      </View>

      <ScrollView scrollY>
        <View className={styles.packages}>
          <Text className={styles.sectionTitle}>选择套餐</Text>
          <View className={styles.packageList}>
            {packages.map(pkg => (
              <View
                key={pkg.id}
                className={classnames(styles.packageItem, selectedPackage === pkg.id && styles.selected)}
                onClick={() => setSelectedPackage(pkg.id)}
              >
                <View style={{ flex: 1 }}>
                  <View className={styles.packageHeader}>
                    <View style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Text className={styles.packageName}>{pkg.name}</Text>
                      {pkg.tag && (
                        <View className={styles.packageTag}>
                          <Text>{pkg.tag}</Text>
                        </View>
                      )}
                    </View>
                    <View className={styles.radio}>
                      <View className={styles.radioInner} />
                    </View>
                  </View>
                  <View className={styles.packagePrice}>
                    <Text className={styles.priceValue}>{pkg.price}</Text>
                    <Text className={styles.priceUnit}>元</Text>
                    {pkg.price < pkg.originalPrice && (
                      <Text className={styles.priceOriginal}>¥{pkg.originalPrice.toFixed(1)}</Text>
                    )}
                  </View>
                  <Text className={styles.packageDesc}>{pkg.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.payMethods}>
          <Text className={styles.sectionTitle}>支付方式</Text>
          {payMethods.map(method => (
            <View
              key={method.id}
              className={classnames(styles.methodItem, selectedMethod === method.id && styles.selected)}
              onClick={() => setSelectedMethod(method.id)}
            >
              <View
                className={styles.methodIcon}
                style={{ backgroundColor: method.iconBg }}
              >
                <Text>{method.icon}</Text>
              </View>
              <View className={styles.methodInfo}>
                <Text className={styles.methodName}>{method.name}</Text>
                <Text className={styles.methodDesc}>{method.desc}</Text>
              </View>
              <View className={styles.radio}>
                <View className={styles.radioInner} />
              </View>
            </View>
          ))}
        </View>

        <View className={styles.history}>
          <Text className={styles.sectionTitle}>支付记录</Text>
          {userPayments.length === 0 ? (
            <View style={{ padding: 60, textAlign: 'center', background: '#fff', borderRadius: 16 }}>
              <Text style={{ fontSize: 60, display: 'block', marginBottom: 16 }}>💳</Text>
              <Text style={{ fontSize: 24, color: '#86909c' }}>暂无支付记录</Text>
            </View>
          ) : (
            userPayments.slice(0, 10).map(record => (
              <View key={record.id} className={styles.historyItem}>
                <View className={styles.historyInfo}>
                  <Text className={styles.historyTitle}>检测次数购买</Text>
                  <Text className={styles.historyTime}>
                    {record.paidAt ? formatDate(record.paidAt, 'YYYY-MM-DD HH:mm') : ''}
                  </Text>
                </View>
                <View style={{ textAlign: 'right' }}>
                  <Text className={styles.historyAmount}>¥{record.amount.toFixed(2)}</Text>
                  <Text className={styles.historyStatus}>
                    {record.status === 'success' ? '支付成功' : '待支付'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <View className={styles.footer}>
        <View className={styles.footerContent}>
          <View>
            <Text className={styles.totalLabel}>应付金额</Text>
            <Text className={styles.totalPrice}>¥{currentPackage.price.toFixed(2)}</Text>
          </View>
          <Button
            className={classnames(styles.payBtn, isPaying && styles.disabled)}
            disabled={isPaying}
            loading={isPaying}
            onClick={handlePay}
          >
            <Text className={styles.payBtnText}>
              {isPaying ? '支付中...' : '立即支付'}
            </Text>
          </Button>
        </View>
      </View>
    </View>
  );
};

export default PaymentPage;
