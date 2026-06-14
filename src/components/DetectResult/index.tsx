import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import { TextSegment, DetectResult } from '../../types';
import { getLevelColor, getLevelText } from '../../utils/detect';

interface DetectResultProps {
  segments: TextSegment[];
  results: DetectResult[];
}

const DetectResultView: React.FC<DetectResultProps> = ({ segments, results }) => {
  const highCount = results.filter(r => r.level === 'high').length;
  const mediumCount = results.filter(r => r.level === 'medium').length;
  const lowCount = results.filter(r => r.level === 'low').length;

  return (
    <View className={styles.resultContainer}>
      {results.length > 0 && (
        <View className={styles.summary}>
          <Text className={styles.summaryTitle}>检测结果</Text>
          <View className={styles.stats}>
            <View className={styles.statItem}>
              <Text className={styles.statCount} style={{ color: getLevelColor('high') }}>{highCount}</Text>
              <Text className={styles.statLabel} style={{ color: getLevelColor('high') }}>高危</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statCount} style={{ color: getLevelColor('medium') }}>{mediumCount}</Text>
              <Text className={styles.statLabel} style={{ color: getLevelColor('medium') }}>中危</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statCount} style={{ color: getLevelColor('low') }}>{lowCount}</Text>
              <Text className={styles.statLabel} style={{ color: getLevelColor('low') }}>低危</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statCount}>{results.length}</Text>
              <Text className={styles.statLabel}>总计</Text>
            </View>
          </View>
        </View>
      )}

      <View className={styles.contentCard}>
        {results.length === 0 ? (
          <View className={styles.cleanResult}>
            <View className={styles.cleanIcon}>✓</View>
            <Text className={styles.cleanTitle}>未检测到违禁词</Text>
            <Text className={styles.cleanDesc}>您的内容很安全，可以放心发布</Text>
          </View>
        ) : (
          <>
            <View className={styles.contentTitle}>内容预览（敏感词已标红）</View>
            <View className={styles.textContent}>
              {segments.map((segment, index) => (
                <Text
                  key={index}
                  className={segment.isSensitive ? styles.sensitiveText : styles.normalText}
                  style={segment.isSensitive ? {
                    color: getLevelColor(segment.sensitiveInfo?.level || 'medium'),
                    backgroundColor: '#fff1f0'
                  } : {}}
                >
                  {segment.text}
                </Text>
              ))}
            </View>
          </>
        )}
      </View>

      {results.length > 0 && (
        <View className={styles.wordList}>
          <Text className={styles.listTitle}>敏感词详情</Text>
          {results.map((result, index) => (
            <View key={index} className={styles.wordItem}>
              <View className={styles.wordHeader}>
                <Text className={styles.wordText} style={{ color: getLevelColor(result.level) }}>
                  {result.word}
                </Text>
                <View 
                  className={styles.levelTag}
                  style={{ 
                    backgroundColor: getLevelColor(result.level) + '15',
                    color: getLevelColor(result.level)
                  }}
                >
                  {getLevelText(result.level)}
                </View>
              </View>
              <View className={styles.wordMeta}>
                <Text className={styles.metaItem}>分类: {result.category}</Text>
                <Text className={styles.metaItem}>位置: 第{result.startIndex + 1}字</Text>
              </View>
              <Text className={styles.wordDesc}>{result.description}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default DetectResultView;
