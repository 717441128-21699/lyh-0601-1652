import React, { useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import StatCard from '@/components/StatCard';
import { useInsuranceStore } from '@/store';
import { formatCurrency } from '@/utils';
import type { AssetCategory } from '@/types';
import styles from './index.module.scss';

const categoryIconMap: Record<AssetCategory, { icon: string; className: string }> = {
  equipment: { icon: '💻', className: styles.equipmentIcon },
  vehicle: { icon: '🚗', className: styles.vehicleIcon },
  valuables: { icon: '💎', className: styles.valuablesIcon }
};

const StatisticsPage: React.FC = () => {
  const { policies, assets, claims, getCategoryStats, getClaimStats } = useInsuranceStore();

  const categoryStats = useMemo(() => getCategoryStats(), [policies, assets]);
  const claimStats = useMemo(() => getClaimStats(), [claims]);

  const overview = useMemo(() => {
    const totalPolicies = policies.length;
    const totalAssets = assets.length;
    const totalCoverage = policies.reduce((sum, p) => sum + p.coverageAmount, 0);
    const totalPremium = policies.reduce((sum, p) => sum + p.premium, 0);
    const insuredAssets = assets.filter(a => a.status === 'insured').length;
    const insuredRate = totalAssets > 0 ? Math.round((insuredAssets / totalAssets) * 100) : 0;
    return { totalPolicies, totalAssets, totalCoverage, totalPremium, insuredAssets, insuredRate };
  }, [policies, assets]);

  const payoutRate = claimStats.totalClaimAmount > 0
    ? Math.round((claimStats.totalReceivedAmount / claimStats.totalClaimAmount) * 100)
    : 0;

  const handleRefresh = () => {
    console.log('[Statistics] 刷新统计');
    setTimeout(() => Taro.stopPullDownRefresh(), 500);
  };

  const recentClaims = claims.slice(0, 5);

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>📊 数据统计中心</Text>
        <Text className={styles.headerSub}>
          企业资产风险管理数据总览 · 投保率 {overview.insuredRate}%
        </Text>
      </View>

      <ScrollView scrollY onPullDownRefresh={handleRefresh}>
        <View className={styles.overviewCards}>
          <StatCard
            label="保单总数"
            value={overview.totalPolicies}
            subText="有效保障合同"
            icon="policy"
            theme="primary"
          />
          <StatCard
            label="资产总数"
            value={overview.totalAssets}
            subText={`已投保 ${overview.insuredAssets} 件`}
            icon="asset"
            theme="success"
          />
          <StatCard
            label="保额总额"
            value={`¥${formatCurrency(overview.totalCoverage)}`}
            subText="累计风险保障"
            icon="coverage"
            theme="purple"
          />
          <StatCard
            label="保费总支出"
            value={`¥${formatCurrency(overview.totalPremium)}`}
            subText="年度保费投入"
            icon="premium"
            theme="warning"
          />
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <View className={styles.sectionTitle}>
              <Text>📈</Text>
              <Text>按类别保费统计</Text>
            </View>
          </View>
          {categoryStats.map(stat => {
            const iconInfo = categoryIconMap[stat.category];
            return (
              <View key={stat.category} className={styles.categoryCard}>
                <View className={styles.categoryHeader}>
                  <View className={styles.categoryName}>
                    <View className={classnames(styles.categoryIcon, iconInfo.className)}>
                      <Text>{iconInfo.icon}</Text>
                    </View>
                    <Text>{stat.categoryName}</Text>
                  </View>
                  <View className={styles.policyCount}>
                    {stat.policyCount} 份保单 · {stat.assetCount} 件资产
                  </View>
                </View>
                <View className={styles.categoryStats}>
                  <View className={styles.statItem}>
                    <Text className={styles.statValue} style={{ color: '#165DFF' }}>
                      ¥{formatCurrency(stat.totalPremium)}
                    </Text>
                    <Text className={styles.statLabel}>保费支出</Text>
                  </View>
                  <View className={styles.statItem}>
                    <Text className={styles.statValue} style={{ color: '#722ED1' }}>
                      ¥{formatCurrency(stat.totalCoverage)}
                    </Text>
                    <Text className={styles.statLabel}>保障额度</Text>
                  </View>
                  <View className={styles.statItem}>
                    <Text className={styles.statValue}>
                      {stat.assetCount > 0 ? Math.round((categoryStats.reduce((s, c) => s + c.assetCount, 0) > 0
                        ? (stat.assetCount / categoryStats.reduce((s, c) => s + c.assetCount, 0)) * 100
                        : 0)}%
                    </Text>
                    <Text className={styles.statLabel}>资产占比</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <View className={styles.sectionTitle}>
              <Text>💰</Text>
              <Text>理赔统计</Text>
            </View>
          </View>
          <View className={styles.claimSection}>
            <View className={styles.claimOverview}>
              <View className={styles.claimStatItem}>
                <Text className={styles.claimStatValue} style={{ color: '#165DFF' }}>
                  {claimStats.total}
                </Text>
                <Text className={styles.claimStatLabel}>理赔总数</Text>
              </View>
              <View className={styles.claimStatItem}>
                <Text className={styles.claimStatValue} style={{ color: '#ff7d00' }}>
                  {claimStats.pending + claimStats.processing}
                </Text>
                <Text className={styles.claimStatLabel}>处理中</Text>
              </View>
              <View className={styles.claimStatItem}>
                <Text className={styles.claimStatValue} style={{ color: '#00b42a' }}>
                  {claimStats.completed}
                </Text>
                <Text className={styles.claimStatLabel}>已完成</Text>
              </View>
              <View className={styles.claimStatItem}>
                <Text className={styles.claimStatValue} style={{ color: '#722ED1' }}>
                  {payoutRate}%
                </Text>
                <Text className={styles.claimStatLabel}>赔付率</Text>
              </View>
            </View>

            <View className={styles.amountRow}>
              <View className={styles.amountCard}>
                <Text className={styles.amountLabel}>申请理赔总额</Text>
                <Text className={styles.amountValue} style={{ color: '#ff7d00' }}>
                  ¥{formatCurrency(claimStats.totalClaimAmount)}
                </Text>
              </View>
              <View className={styles.amountCard}>
                <Text className={styles.amountLabel}>实际到账金额</Text>
                <Text className={styles.amountValue} style={{ color: '#00b42a' }}>
                  ¥{formatCurrency(claimStats.totalReceivedAmount)}
                </Text>
                {payoutRate > 0 && (
                  <Text className={styles.rateText}>赔付率 {payoutRate}%</Text>
                )}
              </View>
            </View>

            <View className={styles.historyHeader}>
              <Text className={styles.historyTitle}>📝 最近理赔记录</Text>
              <Text className={styles.historyCount}>共 {claims.length} 条</Text>
            </View>
            {recentClaims.map(claim => (
              <View key={claim.id} className={styles.historyItem}>
                <View className={styles.historyInfo}>
                  <Text className={styles.historyName}>{claim.assetName}</Text>
                  <Text className={styles.historyNo}>{claim.claimNo}</Text>
                </View>
                <Text className={styles.historyAmount}>¥{formatCurrency(claim.claimAmount)}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default StatisticsPage;
