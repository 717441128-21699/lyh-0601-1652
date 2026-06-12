import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { Asset } from '@/types';
import StatusTag from '@/components/StatusTag';
import { formatCurrency, formatDate, getAssetCategoryText } from '@/utils';
import styles from './index.module.scss';

interface AssetCardProps {
  asset: Asset;
  onClick?: () => void;
  onToggleKey?: () => void;
}

const iconClassMap = {
  equipment: styles.equipmentIcon,
  vehicle: styles.vehicleIcon,
  valuables: styles.valuablesIcon
};

const iconEmojiMap = {
  equipment: '💻',
  vehicle: '🚗',
  valuables: '💎'
};

const AssetCard: React.FC<AssetCardProps> = ({ asset, onClick, onToggleKey }) => {
  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.header}>
        <View className={classnames(styles.assetIcon, iconClassMap[asset.category])}>
          <Text>{iconEmojiMap[asset.category]}</Text>
        </View>
        <View className={styles.headerContent}>
          <Text className={styles.assetName}>{asset.name}</Text>
          <View className={styles.tagRow}>
            <StatusTag status={asset.status} text={asset.status === 'insured' ? '已投保' : '未投保'} />
            <StatusTag status="default" text={getAssetCategoryText(asset.category)} />
            {asset.isKeyAsset && <StatusTag status="key" text="重点保障" />}
          </View>
        </View>
      </View>

      <View className={styles.infoGrid}>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>品牌型号</Text>
          <Text className={styles.infoValue}>{asset.brand} {asset.model}</Text>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>资产编号</Text>
          <Text className={styles.infoValue}>{asset.serialNo}</Text>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>购置日期</Text>
          <Text className={styles.infoValue}>{formatDate(asset.purchaseDate)}</Text>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoLabel}>购置金额</Text>
          <Text className={classnames(styles.infoValue, styles.price)}>¥{formatCurrency(asset.purchasePrice)}</Text>
        </View>
        {asset.remark && (
          <View className={classnames(styles.infoItem, styles.full)}>
            <Text className={styles.infoLabel}>备注</Text>
            <Text className={styles.infoValue}>{asset.remark}</Text>
          </View>
        )}
      </View>

      <View className={styles.footer}>
        <View className={styles.responsible}>
          <Text>👤 {asset.responsible}</Text>
        </View>
        <View className={styles.department}>{asset.department}</View>
      </View>
    </View>
  );
};

export default AssetCard;
