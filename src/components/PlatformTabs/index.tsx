import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import { PlatformType, PlatformConfig } from '../../types';

interface PlatformTabsProps {
  platforms: PlatformConfig[];
  currentPlatform: PlatformType;
  onChange: (platform: PlatformType) => void;
}

const PlatformTabs: React.FC<PlatformTabsProps> = ({ 
  platforms, 
  currentPlatform, 
  onChange 
}) => {
  const enabledPlatforms = platforms.filter(p => p.enabled);
  
  return (
    <ScrollView scrollX className={styles.tabsContainer}>
      <View className={styles.tabs}>
        {enabledPlatforms.map(platform => (
          <View
            key={platform.id}
            className={classnames(
              styles.tabItem,
              currentPlatform === platform.id && styles.active
            )}
            style={{ 
              borderColor: currentPlatform === platform.id ? platform.color : 'transparent',
              color: currentPlatform === platform.id ? platform.color : '#4e5969'
            }}
            onClick={() => onChange(platform.id)}
          >
            <Text className={styles.tabText}>{platform.name}</Text>
            {currentPlatform === platform.id && (
              <View 
                className={styles.activeIndicator}
                style={{ backgroundColor: platform.color }}
              />
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default PlatformTabs;
