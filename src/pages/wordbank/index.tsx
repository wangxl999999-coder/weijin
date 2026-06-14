import React, { useState, useEffect } from 'react';
import { View, Text, Input, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { PlatformType, ForbiddenWord, UserWord } from '../../types';
import PlatformTabs from '../../components/PlatformTabs';
import WordItem from '../../components/WordItem';
import { useWordBankStore } from '../../store/useWordBankStore';
import { useDetectStore } from '../../store/useDetectStore';

type SectionType = 'system' | 'user';

const WordBankPage: React.FC = () => {
  const {
    systemWords,
    userWords,
    platformConfigs,
    initWordBank,
    addUserWord,
    removeUserWord,
    clearUserWords,
    getUserWordsByPlatform
  } = useWordBankStore();

  const { currentPlatform, setPlatform } = useDetectStore();

  const [activeSection, setActiveSection] = useState<SectionType>('system');
  const [newWord, setNewWord] = useState('');
  const [searchText, setSearchText] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initWordBank();
    setIsInitialized(true);
  }, []);

  const handlePlatformChange = (platform: PlatformType) => {
    setPlatform(platform);
    setSearchText('');
  };

  const handleAddWord = () => {
    if (!newWord.trim()) {
      Taro.showToast({ title: '请输入敏感词', icon: 'none' });
      return;
    }
    const success = addUserWord(newWord.trim(), currentPlatform);
    if (success) {
      setNewWord('');
    }
  };

  const handleRemoveWord = (id: string) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这个敏感词吗？',
      success: (res) => {
        if (res.confirm) {
          removeUserWord(id);
        }
      }
    });
  };

  const handleClearUserWords = () => {
    Taro.showModal({
      title: '确认清空',
      content: '确定要清空当前平台的所有自定义词吗？',
      success: (res) => {
        if (res.confirm) {
          clearUserWords(currentPlatform);
        }
      }
    });
  };

  const platformSystemWords = (systemWords[currentPlatform] || []) as ForbiddenWord[];
  const platformUserWords = getUserWordsByPlatform(currentPlatform);

  const filteredSystemWords = platformSystemWords.filter(w =>
    w.word.includes(searchText) || w.category.includes(searchText)
  );
  const filteredUserWords = platformUserWords.filter(w =>
    w.word.includes(searchText)
  );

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
      <Text className={styles.title}>词库管理</Text>
      <Text className={styles.subtitle}>多平台违禁词库管理</Text>
    </View>

    <View className={styles.tabsSection}>
      <PlatformTabs
        platforms={platformConfigs}
        currentPlatform={currentPlatform}
        onChange={handlePlatformChange}
      />

      <View className={styles.sectionTabs}>
        <View
          className={classnames(styles.sectionTab, activeSection === 'system' && styles.active)}
          onClick={() => setActiveSection('system')}
        >
          <Text className={styles.sectionTabText}>系统词库</Text>
        </View>
        <View
          className={classnames(styles.sectionTab, activeSection === 'user' && styles.active)}
          onClick={() => setActiveSection('user')}
        >
          <Text className={styles.sectionTabText}>自定义词库</Text>
        </View>
      </View>
    </View>

    <View className={styles.statsRow}>
      <View className={styles.statItem}>
        <Text className={styles.statValue}>{platformSystemWords.length}</Text>
        <Text className={styles.statLabel}>系统词</Text>
      </View>
      <View className={styles.statItem}>
        <Text className={styles.statValue}>{platformUserWords.length}</Text>
        <Text className={styles.statLabel}>自定义词</Text>
      </View>
    </View>

    {activeSection === 'user' && (
      <View className={styles.addSection}>
        <Text className={styles.addTitle}>添加自定义敏感词</Text>
        <View className={styles.addInputRow}>
          <Input
            className={styles.addInput}
            placeholder="请输入敏感词"
            placeholderStyle="color: #c9cdd4"
            value={newWord}
            onInput={(e) => setNewWord(e.detail.value)}
            onConfirm={handleAddWord}
          />
          <Button className={styles.addBtn} onClick={handleAddWord}>
            <Text className={styles.addBtnText}>添加</Text>
          </Button>
        </View>
      </View>
    )}

    <View className={styles.wordListSection}>
      <View className={styles.listHeader}>
        <Text className={styles.listTitle}>
          {activeSection === 'system' ? '系统词库' : '自定义词库'}
        </Text>
        {activeSection === 'user' && platformUserWords.length > 0 && (
          <Button className={styles.clearBtn} onClick={handleClearUserWords}>
            <Text className={styles.clearBtnText}>清空</Text>
          </Button>
        )}
      </View>

      <Input
        className={styles.searchInput}
        placeholder="搜索关键词..."
        placeholderStyle="color: #c9cdd4"
        value={searchText}
        onInput={(e) => setSearchText(e.detail.value)}
      />

      <ScrollView scrollY className={styles.wordList}>
        {activeSection === 'system' ? (
          filteredSystemWords.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📭</Text>
              <Text className={styles.emptyText}>暂无匹配的系统词</Text>
            </View>
          ) : (
            filteredSystemWords.map((word) => (
              <WordItem key={word.id} word={word} type="system" />
            ))
          )
        ) : (
          filteredUserWords.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📝</Text>
              <Text className={styles.emptyText}>
                {searchText ? '暂无匹配的自定义词' : '还没有添加自定义词'}
              </Text>
            </View>
          ) : (
            filteredUserWords.map((word) => (
              <WordItem
                key={word.id}
                word={word}
                type="user"
                showDelete
                onDelete={handleRemoveWord}
              />
            ))
          )
        )}
      </ScrollView>
      </View>
    </View>
  );
};

export default WordBankPage;
