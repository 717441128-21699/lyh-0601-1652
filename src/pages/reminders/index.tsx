import React, { useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import StatCard from '@/components/StatCard';
import { useInsuranceStore } from '@/store';
import { formatCurrency, formatDate, getDaysRemaining } from '@/utils';
import styles from './index.module.scss';

const RemindersPage: React.FC = () => {
  const { policies, assets, getExpiringPolicies, getUninsuredAssets } = useInsuranceStore();

  const expiringPolicies = useMemo(() => getExpiringPolicies(), [policies]);
  const uninsuredAssets = useMemo(() => getUninsuredAssets(), [assets]);

  const stats = useMemo(() => {
    const expiring = expiringPolicies.filter(p => p.status === 'expiring').length;
    const expired = expiringPolicies.filter(p => p.status === 'expired').length;
    const totalAtRisk = expiring + expired + uninsuredAssets.length;
    const uninsuredValue = uninsuredAssets.reduce((sum, a) => sum + a.purchasePrice, 0);
    return { expiring, expired, uninsured: uninsuredAssets.length, totalAtRisk, uninsuredValue };
  }, [expiringPolicies, uninsuredAssets]);

  const handleExport = () => {
    const list = expiringPolicies.map(p => ({
      保单号: p.policyNo,
      险种: p.insuranceType,
      保险公司: p.insuranceCompany,
      到期日期: p.endDate,
      剩余天数: getDaysRemaining(p.endDate),
      保额: p.coverageAmount,
      保费: p.premium
    }));
    console.log('[Reminders] 导出续保清单:', list);
    Taro.showToast({ title: '已生成续保清单', icon: 'success' });
  };

  const handleRefresh = () => {
    console.log('[Reminders] 刷新提醒');
    setTimeout(() => Taro.stopPullDownRefresh(), 500);
  };

  return (
    <View className={styles.page}>
      <View className={styles.banner}>
        <Text className={styles.bannerTitle}>🔔 保单到期提醒</Text>
        <Text className={styles.bannerSub}>
          共 {stats.totalAtRisk} 项需处理，{stats.expired} 份已过期，{stats.uninsured} 件资产未投保
        </Text>
        <Text className={styles.bannerIcon}>⏰</Text>
      </View>

      <View className={styles.statCards}>
        <StatCard
          label="即将到期"
          value={stats.expiring}
          subText="30天内到期"
          icon="warning"
          theme="warning"
        />
        <StatCard
          label="已过期保单"
          value={stats.expired}
          subText="保障已中断"
          icon="expired"
          theme="error"
        />
        <StatCard
          label="未投保资产"
          value={stats.uninsured}
          subText={`总价值 ¥${formatCurrency(stats.uninsuredValue)}`}
          icon="asset"
          theme="purple"
        />
        <StatCard
          label="待处理总数"
          value={stats.totalAtRisk}
          subText="请尽快处理"
          icon="warning"
          theme="primary"
        />
      </View>

      <ScrollView scrollY onPullDownRefresh={handleRefresh} style={{ paddingBottom: 60 }}>
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <View className={styles.sectionTitle}>
              <Text>📋</Text>
              <Text>到期保单</Text>
              <View className={styles.sectionCount}>{expiringPolicies.length}</View>
            </View>
            <Button className={styles.exportBtn} onClick={handleExport}>
              导出清单
            </Button>
          </View>
          <View className={styles.listArea}>
            {expiringPolicies.length === 0 ? (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>✅</Text>
                <Text className={styles.emptyText}>暂无到期保单，状态良好</Text>
              </View>
            ) : (
              expiringPolicies.map(policy => {
                const days = getDaysRemaining(policy.endDate);
                const isExpired = days < 0;
                return (
                  <View
                    key={policy.id}
                    className={classnames(styles.policyCard, isExpired && styles.expired)}
                  >
                    <View className={styles.policyHeader}>
                      <View className={styles.policyTitle}>
                        <Text className={styles.policyType}>{policy.insuranceType}</Text>
                        <Text className={styles.policyNo}>
                          {policy.policyNo} · {policy.insuranceCompany}
                        </Text>
                      </View>
                      <View className={classnames(styles.countdownBadge, isExpired && styles.expired)}>
                        {isExpired ? `已过期 ${Math.abs(days)} 天` : `剩余 ${days} 天`}
                      </View>
                    </View>
                    <View className={styles.policyInfo}>
                      <View className={styles.infoItem}>
                        <Text className={styles.infoLabel}>到期日期</Text>
                        <Text className={classnames(styles.infoValue, isExpired ? styles.dangerValue : styles.warnValue)}>
                          {formatDate(policy.endDate)}
                        </Text>
                      </View>
                      <View className={styles.infoItem}>
                        <Text className={styles.infoLabel}>保额</Text>
                        <Text className={styles.infoValue}>¥{formatCurrency(policy.coverageAmount)}</Text>
                      </View>
                      <View className={styles.infoItem}>
                        <Text className={styles.infoLabel}>关联资产</Text>
                        <Text className={styles.infoValue}>{policy.assetIds.length} 件</Text>
                      </View>
                      <View className={styles.infoItem}>
                        <Text className={styles.infoLabel}>保费</Text>
                        <Text className={styles.infoValue}>¥{formatCurrency(policy.premium)}</Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <View className={styles.sectionTitle}>
              <Text>📦</Text>
              <Text>未投保资产筛查</Text>
              <View className={styles.sectionCount} style={{ background: 'rgba(114, 46, 209, 0.1)', color: '#722ed1' }}>
                {uninsuredAssets.length}
              </View>
            </View>
          </View>
          <View className={styles.listArea}>
            {uninsuredAssets.length === 0 ? (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>🎉</Text>
                <Text className={styles.emptyText}>所有资产均已投保</Text>
              </View>
            ) : (
              uninsuredAssets.map(asset => (
                <View key={asset.id} className={styles.assetCard}>
                  <View className={styles.assetInfo}>
                    <Text className={styles.assetName}>{asset.name}</Text>
                    <View className={styles.assetMeta}>
                      <Text>{asset.department}</Text>
                      <Text>·</Text>
                      <Text>责任人: {asset.responsible}</Text>
                    </View>
                  </View>
                  <Text className={styles.assetPrice}>¥{formatCurrency(asset.purchasePrice)}</Text>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default RemindersPage;
