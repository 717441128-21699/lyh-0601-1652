import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface StatusTagProps {
  status: string;
  text: string;
}

const StatusTag: React.FC<StatusTagProps> = ({ status, text }) => {
  const validStatuses = [
    'active', 'expiring', 'expired', 'key',
    'insured', 'uninsured',
    'pending', 'processing', 'approved', 'rejected', 'completed'
  ];
  const tagClass = validStatuses.includes(status) ? status : 'default';

  return (
    <View className={classnames(styles.tag, styles[tagClass])}>
      <Text>{text}</Text>
    </View>
  );
};

export default StatusTag;
