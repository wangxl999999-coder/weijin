import React, { useState, useEffect } from 'react';
import { View, Text, Button, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { PlatformType, ForbiddenWord } from '../../types';
import StatCard from '../../components/StatCard';
import { useUserStore } from '../../store/useUserStore';
import { useWordBankStore } from '../../store/useWordBankStore';
import { mockStatistics, mockUsers } from '../../data/mockData';
import { platforms } from '../../data/forbiddenWords';
import { getLevelColor, getLevelText } from '../../utils/detect';

type TabType = 'stats' | 'users' | 'platforms' | 'words';

const categoryColors: Record<string, string> = {
  '极限词': '#f53f3f',
  '医疗词': '#ff7d00',
  '导流词': '#722ed1',
  '违规词': '#165dff',
  '敏感词': '#00b42a',
  '夸大词': '#86909c',
  '虚假词': '#ffc400',
  '承诺词': '#14c9c9'
};

const AdminPage: React.FC = () => {
  const { initUser } = useUserStore();
  const {
    platformConfigs,
    systemWords,
    togglePlatform,
    addSystemWord,
    removeSystemWord,
    initWordBank
  } = useWordBankStore();

  const [activeTab, setActiveTab] = useState<TabType>('stats');
  const [isInitialized, setIsInitialized] = useState(false);
  const [stats] = useState(mockStatistics);
  const [users] = useState(mockUsers);
  const [newWord, setNewWord] = useState('');
  const [newWordCategory, setNewWordCategory] = useState('极限词');
  const [newWordLevel, setNewWordLevel] = useState<'high' | 'medium' | 'low'>('high');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>('xhs');

  useEffect(() => {
    initUser();
    initWordBank();
    setIsInitialized(true);
  }, []);

  const handleTogglePlatform = (platformId: string) => {
    togglePlatform(platformId);
  };

  const handleAddWord = () => {
    if (!newWord.trim()) {
      Taro.showToast({ title: '请输入敏感词', icon: 'none' });
      return;
    }
    addSystemWord({
      word: newWord.trim(),
      platform: selectedPlatform,
      category: newWordCategory,
      level: newWordLevel,
      description: `管理员添加的${newWordCategory}违禁词`
    });
    setNewWord('');
  };

  const handleRemoveWord = (id: string) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这个系统词吗？',
      success: (res) => {
        if (res.confirm) {
          removeSystemWord(id);
        }
      }
    });
  };

  const currentSystemWords = (systemWords[selectedPlatform] || []) as ForbiddenWord[];

  const tabs = [
    { id: 'stats', label: '数据统计' },
    { id: 'users', label: '用户管理' },
    { id: 'platforms', label: '平台管理' },
    { id: 'words', label: '违禁词管理' }
  ];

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
        <Text className={styles.title}>管理后台</Text>
        <Text className={styles.subtitle}>数据管理与运营分析</Text>
      </View>

      <ScrollView scrollX className={styles.tabs}>
        {tabs.map(tab => (
          <View
            key={tab.id}
            className={classnames(styles.tab, activeTab === tab.id && styles.active)}
            onClick={() => setActiveTab(tab.id as TabType)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
          </View>
        ))}
      </ScrollView>

      <View className={styles.content}>
        {activeTab === 'stats' && (
          <>
            <View className={styles.statsGrid}>
              <StatCard
                title="总用户数"
                value={stats.totalUsers}
                icon="👥"
                color="#165dff"
              />
              <StatCard
                title="总检测次数"
                value={stats.totalDetects}
                icon="🔍"
                color="#722ed1"
              />
              <StatCard
                title="总敏感词数"
                value={stats.totalSensitive}
                icon="⚠️"
                color="#ff7d00"
              />
              <StatCard
                title="总营收"
                value={`¥${stats.totalPayments.toFixed(2)}`}
                icon="💰"
                color="#00b42a"
              />
            </View>

            <View className={styles.chartCard}>
              <Text className={styles.chartTitle}>今日检测趋势</Text>
              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 24, color: '#86909c' }}>今日检测次数：{stats.todayDetects}</Text>
              </View>
              <View className={styles.chartBars}>
                {stats.dailyStats.map((item, index) => (
                  <View
                    key={index}
                    className={styles.chartBar}
                    style={{
                      height: `${Math.max(10, (item.count / 200) * 100)}%`,
                      background: index === stats.dailyStats.length - 1
                        ? 'linear-gradient(180deg, #4080ff, #165dff)'
                        : 'linear-gradient(180deg, #9254de, #722ed1)'
                    }}
                  >
                    <Text className={styles.chartBarValue}>{item.count}</Text>
                  </View>
                ))}
              </View>
              <View className={styles.chartLabels}>
                {stats.dailyStats.map((item, index) => (
                  <Text key={index} className={styles.chartLabel}>{item.date}</Text>
                ))}
              </View>
            </View>

            <View className={styles.chartCard}>
              <Text className={styles.chartTitle}>平台分布</Text>
              {stats.platformStats.map((item, index) => {
                const platform = platforms.find(p => p.id === item.platform);
                return (
                  <View key={index} className={styles.platformBar}>
                    <View className={styles.platformBarHeader}>
                      <Text className={styles.platformBarName}>{platform?.name || item.platform}</Text>
                      <Text className={styles.platformBarPercent}>{item.percentage}%</Text>
                    </View>
                    <View className={styles.platformBarTrack}>
                      <View
                        className={styles.platformBarFill}
                        style={{
                          width: `${item.percentage}%`,
                          background: platform?.color || '#165dff'
                        }}
                      />
                    </View>
                  </View>
                );
              })}
            </View>

            <View className={styles.chartCard}>
              <Text className={styles.chartTitle}>敏感词分类分布</Text>
              <View className={styles.pieChart}>
                <View className={styles.pieCenter}>
                  <Text className={styles.pieValue}>{stats.totalSensitive}</Text>
                  <Text className={styles.pieLabel}>敏感词总数</Text>
                </View>
              </View>
              <View className={styles.categoryLegend}>
                {stats.categoryStats.map((item, index) => (
                  <View key={index} className={styles.categoryItem}>
                    <View
                      className={styles.categoryDot}
                      style={{ backgroundColor: categoryColors[item.category] || '#86909c' }}
                    />
                    <Text className={styles.categoryName}>
                      {item.category} ({item.count})
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        {activeTab === 'users' && (
          <View className={styles.manageCard}>
            <View className={styles.manageHeader}>
              <Text className={styles.manageTitle}>用户列表</Text>
              <Text style={{ fontSize: 24, color: '#86909c' }}>共 {users.length} 人</Text>
            </View>
            <ScrollView scrollY style={{ maxHeight: 800 }}>
              {users.map(user => (
                <View key={user.id} className={styles.userItem}>
                  <View className={styles.userInfo}>
                    <View className={styles.userAvatar}>
                      <Text>👤</Text>
                    </View>
                    <View className={styles.userDetail}>
                      <Text className={styles.userName}>{user.nickname}</Text>
                      <Text className={styles.userMeta}>{user.phone} · {user.createdAt?.split('T')[0]}</Text>
                      {user.isAdmin && (
                        <View className={classnames(styles.userTag, styles.userTagAdmin)}>
                          <Text>管理员</Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <View className={styles.userStats}>
                    <Text className={styles.userStat}>{user.totalDetects} 次检测</Text>
                    <Text className={styles.userStat} style={{ color: '#ff7d00', fontWeight: 500 }}>
                      ¥{user.totalPayments.toFixed(2)}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {activeTab === 'platforms' && (
          <View className={styles.manageCard}>
            <View className={styles.manageHeader}>
              <Text className={styles.manageTitle}>平台管理</Text>
            </View>
            <ScrollView scrollY style={{ maxHeight: 600 }}>
              {platformConfigs.map(platform => (
                <View key={platform.id} className={styles.platformItem}>
                  <View className={styles.platformInfo}>
                    <View
                      className={styles.platformColor}
                      style={{ backgroundColor: platform.color }}
                    />
                    <View>
                      <Text className={styles.platformText}>{platform.name}</Text>
                      <Text className={styles.platformDesc}>{platform.description}</Text>
                    </View>
                  </View>
                  <View
                    className={classnames(styles.switch, platform.enabled && styles.active)}
                    onClick={() => handleTogglePlatform(platform.id)}
                  >
                    <View className={styles.switchDot} />
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {activeTab === 'words' && (
          <View className={styles.manageCard}>
            <View className={styles.manageHeader}>
              <Text className={styles.manageTitle}>违禁词管理</Text>
              <Text style={{ fontSize: 24, color: '#86909c' }}>
                当前平台：{platforms.find(p => p.id === selectedPlatform)?.name}
              </Text>
            </View>

            <ScrollView scrollX style={{ marginBottom: 16 }}>
              <View style={{ display: 'flex', gap: 8, paddingRight: 32 }}>
                {platforms.map(platform => (
                  <View
                    key={platform.id}
                    style={{
                      padding: '8rpx 24rpx',
                      borderRadius: 24,
                      background: selectedPlatform === platform.id ? platform.color : '#f5f6f7',
                      color: selectedPlatform === platform.id ? '#fff' : '#4e5969',
                      whiteSpace: 'nowrap'
                    }}
                    onClick={() => setSelectedPlatform(platform.id)}
                  >
                    <Text style={{ fontSize: 24 }}>{platform.name}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View className={styles.inputRow}>
              <Input
                className={styles.input}
                placeholder="输入违禁词"
                placeholderStyle="color: #c9cdd4"
                value={newWord}
                onInput={(e) => setNewWord(e.detail.value)}
              />
              <Input
                className={styles.input}
                placeholder="分类"
                placeholderStyle="color: #c9cdd4"
                value={newWordCategory}
                onInput={(e) => setNewWordCategory(e.detail.value)}
              />
              <View
                className={styles.selector}
                onClick={() => {
                  const levels: Array<'high' | 'medium' | 'low'> = ['high', 'medium', 'low'];
                  const labels = ['高危', '中危', '低危'];
                  Taro.showActionSheet({
                    itemList: labels,
                    success: (res) => {
                      setNewWordLevel(levels[res.tapIndex]);
                    }
                  });
                }}
              >
                <Text style={{ fontSize: 24, color: getLevelColor(newWordLevel) }}>
                  {getLevelText(newWordLevel)}
                </Text>
              </View>
            </View>

            <Button className={styles.addBtn} onClick={handleAddWord} style={{ marginBottom: 24 }}>
              <Text className={styles.addBtnText}>+ 添加违禁词</Text>
            </Button>

            <ScrollView scrollY style={{ maxHeight: 500 }}>
              {currentSystemWords.length === 0 ? (
                <View style={{ padding: 60, textAlign: 'center' }}>
                  <Text style={{ fontSize: 60, display: 'block', marginBottom: 16 }}>📭</Text>
                  <Text style={{ fontSize: 24, color: '#86909c' }}>暂无违禁词</Text>
                </View>
              ) : (
                currentSystemWords.map(word => (
                  <View key={word.id} className={styles.wordManageItem}>
                    <View className={styles.wordInfo}>
                      <Text className={styles.wordText}>{word.word}</Text>
                      <View className={styles.wordMeta}>
                        <View
                          className={styles.wordLevel}
                          style={{
                            backgroundColor: getLevelColor(word.level) + '15',
                            color: getLevelColor(word.level)
                          }}
                        >
                          <Text>{getLevelText(word.level)}</Text>
                        </View>
                        <Text className={styles.wordCategory}>{word.category}</Text>
                      </View>
                    </View>
                    <View className={styles.wordActions}>
                      <Button
                        className={classnames(styles.actionBtn, styles.deleteBtn)}
                        onClick={() => handleRemoveWord(word.id)}
                      >
                        <Text className={classnames(styles.actionBtnText, styles.deleteBtn)}>删除</Text>
                      </Button>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );
};

export default AdminPage;
