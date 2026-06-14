import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  color?: string;
  icon?: string;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  color = '#165dff',
  icon,
  onClick
}) => {
  return (
    <View 
      className={classnames(styles.statCard, onClick && styles.clickable)}
      style={{ borderLeftColor: color }}
      onClick={onClick}
    >
      {icon && (
        <View className={styles.icon} style={{ backgroundColor: color + '15', color }}>
          <Text>{icon}</Text>
        </View>
      )}
      <View className={styles.content}>
        <Text className={styles.value} style={{ color }}>{value}</Text>
        <Text className={styles.title}>{title}</Text>
        {subtitle && <Text className={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
};

export default StatCard;
