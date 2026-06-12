import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { Claim } from '@/types';
import StatusTag from '@/components/StatusTag';
import { formatCurrency, formatDateTime, getClaimStatusText } from '@/utils';
import styles from './index.module.scss';

interface ClaimCardProps {
  claim: Claim;
  onClick?: () => void;
}

const ClaimCard: React.FC<ClaimCardProps> = ({ claim, onClick }) => {
  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.header}>
        <View className={styles.left}>
          <View className={styles.claimNo}>
            <Text>{claim.claimNo}</Text>
            <View className={styles.policyBadge}>{claim.policyNo}</View>
          </View>
          <Text className={styles.assetName}>{claim.assetName}</Text>
        </View>
        <StatusTag status={claim.status} text={getClaimStatusText(claim.status)} />
      </View>

      <View className={styles.content}>
        <Text className={styles.description}>{claim.lossDescription}</Text>

        <View className={styles.amountRow}>
          <View className={styles.amountItem}>
            <Text className={styles.amountLabel}>申请理赔</Text>
            <Text className={classnames(styles.amountValue, styles.claimAmount)}>
              ¥{formatCurrency(claim.claimAmount)}
            </Text>
          </View>
          <View className={styles.amountItem}>
            <Text className={styles.amountLabel}>已到账</Text>
            <Text className={classnames(styles.amountValue, styles.receivedAmount)}>
              ¥{formatCurrency(claim.receivedAmount)}
            </Text>
          </View>
        </View>

        <View className={styles.timeRow}>
          <View className={styles.timeItem}>
            <Text>🕐</Text>
            <Text>事故: {formatDateTime(claim.incidentTime)}</Text>
          </View>
          <View className={styles.timeItem}>
            <Text>📞</Text>
            <Text>报案: {formatDateTime(claim.reportTime)}</Text>
          </View>
        </View>

        {claim.remark && (
          <Text className={styles.remark}>💬 {claim.remark}</Text>
        )}
      </View>
    </View>
  );
};

export default ClaimCard;
