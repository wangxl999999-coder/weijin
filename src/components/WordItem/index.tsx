import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import { ForbiddenWord, UserWord } from '../../types';
import { getLevelColor, getLevelText } from '../../utils/detect';

interface WordItemProps {
  word: ForbiddenWord | UserWord;
  showDelete?: boolean;
  onDelete?: (id: string) => void;
  type?: 'system' | 'user';
}

const WordItem: React.FC<WordItemProps> = ({ 
  word, 
  showDelete = false, 
  onDelete,
  type = 'system'
}) => {
  const isSystem = type === 'system';
  const systemWord = word as ForbiddenWord;
  const level = isSystem ? systemWord.level : 'medium';
  const category = isSystem ? systemWord.category : '自定义';
  
  return (
    <View className={styles.wordItem}>
      <View className={styles.wordContent}>
        <View className={styles.wordHeader}>
          <Text className={styles.wordText}>{word.word}</Text>
          <View className={styles.wordTags}>
            {isSystem && (
              <View 
                className={classnames(styles.tag, styles.levelTag)}
                style={{ 
                  backgroundColor: getLevelColor(level) + '15',
                  color: getLevelColor(level)
                }}
              >
                {getLevelText(level)}
              </View>
            )}
            <View className={classnames(styles.tag, styles.categoryTag)}>
              {category}
            </View>
          </View>
        </View>
        {isSystem && systemWord.description && (
          <Text className={styles.wordDesc}>{systemWord.description}</Text>
        )}
      </View>
      {showDelete && onDelete && (
        <View 
          className={styles.deleteBtn}
          onClick={() => onDelete(word.id)}
        >
          <Text className={styles.deleteText}>删除</Text>
        </View>
      )}
    </View>
  );
};

export default WordItem;
