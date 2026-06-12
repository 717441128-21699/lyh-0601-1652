import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { Policy } from '@/types';
import StatusTag from '@/components/StatusTag';
import { formatCurrency, formatDate, getPolicyStatusText, getDaysRemaining } from '@/utils';
import styles from './index.module.scss';

interface PolicyCardProps {
  policy: Policy;
  onClick?: () => void;
}

const PolicyCard: React.FC<PolicyCardProps> = ({ policy, onClick }) => {
  const daysRemaining = getDaysRemaining(policy.endDate);

  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.header}>
        <View className={styles.left}>
          <Text className={styles.policyNo}>{policy.policyNo}</Text>
          <Text className={styles.typeName}>{policy.insuranceType}</Text>
        </View>
        <StatusTag status={policy.status} text={getPolicyStatusText(policy.status)} />
      </View>

      <View className={styles.infoGrid}>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>保额</Text>
          <Text className={classnames(styles.infoValue, styles.highlight)}>
            ¥{formatCurrency(policy.coverageAmount)}
          </Text>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>保费</Text>
          <Text className={styles.infoValue}>¥{formatCurrency(policy.premium)}</Text>
        </View>
        <View className={classnames(styles.infoItem, styles.full)}>
          <Text className={styles.infoLabel}>保障期限</Text>
          <View className={styles.dateRow}>
            <Text className={styles.infoValue}>
              {formatDate(policy.startDate)} ~ {formatDate(policy.endDate)}
            </Text>
            <View className={styles.assetCount}>
              关联资产 {policy.assetIds.length} 件
            </View>
            {policy.status !== 'expired' && (
              <View className={styles.assetCount}
                style={policy.status === 'expiring' ? { background: 'rgba(255, 125, 0, 0.1)', color: '#ff7d00' } : {}}>
                {daysRemaining >= 0 ? `剩余 ${daysRemaining} 天` : `已过期 ${Math.abs(daysRemaining)} 天`}
              </View>
            )}
          </View>
        </View>
      </View>

      <View className={styles.footer}>
        <Text className={styles.companyName}>{policy.insuranceCompany}</Text>
        {policy.remark && <Text className={styles.remark}>{policy.remark}</Text>}
      </View>
    </View>
  );
};

export default PolicyCard;
