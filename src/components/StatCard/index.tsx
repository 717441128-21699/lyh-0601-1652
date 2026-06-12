import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

type StatCardTheme = 'primary' | 'success' | 'warning' | 'error' | 'purple';

interface StatCardProps {
  label: string;
  value: string | number;
  subText?: string;
  icon?: string;
  theme?: StatCardTheme;
  onClick?: () => void;
}

const themeMap: Record<StatCardTheme, string> = {
  primary: 'primaryBg',
  success: 'successBg',
  warning: 'warningBg',
  error: 'errorBg',
  purple: 'purpleBg'
};

const iconMap: Record<string, string> = {
  policy: '📋',
  asset: '📦',
  claim: '📝',
  premium: '💰',
  coverage: '🛡️',
  warning: '⚠️',
  expired: '⏰',
  check: '✅'
};

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subText,
  icon = 'policy',
  theme = 'primary',
  onClick
}) => {
  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.header}>
        <Text className={styles.label}>{label}</Text>
        <View className={classnames(styles.iconBox, styles[themeMap[theme]])}>
          <Text>{iconMap[icon] || '📊'}</Text>
        </View>
      </View>
      <Text className={styles.value}>{value}</Text>
      {subText && <Text className={styles.subText}>{subText}</Text>}
    </View>
  );
};

export default StatCard;
