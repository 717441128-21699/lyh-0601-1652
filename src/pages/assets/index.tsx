import React, { useMemo, useState } from 'react';
import { View, Text, Input, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import AssetCard from '@/components/AssetCard';
import StatCard from '@/components/StatCard';
import { useInsuranceStore } from '@/store';
import { formatCurrency } from '@/utils';
import styles from './index.module.scss';

const categoryOptions = [
  { value: 'all', label: '全部类别' },
  { value: 'equipment', label: '💻 设备' },
  { value: 'vehicle', label: '🚗 车辆' },
  { value: 'valuables', label: '💎 贵重物品' }
];

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'insured', label: '✅ 已投保' },
  { value: 'uninsured', label: '⚠️ 未投保' },
  { value: 'key', label: '⭐ 重点保障' }
];

const AssetsPage: React.FC = () => {
  const {
    assets,
    selectedCategory,
    selectedStatus,
    searchKeyword,
    setSelectedCategory,
    setSelectedStatus,
    setSearchKeyword,
    getFilteredAssets,
    toggleKeyAsset
  } = useInsuranceStore();

  const [localCategory, setLocalCategory] = useState(selectedCategory);
  const [localStatus, setLocalStatus] = useState(selectedStatus);

  const handleCategoryChange = (val: string) => {
    setLocalCategory(val);
    setSelectedCategory(val);
  };

  const handleStatusChange = (val: string) => {
    setLocalStatus(val);
    setSelectedStatus(val);
  };

  const filteredAssets = useMemo(
    () => getFilteredAssets(),
    [assets, localCategory, localStatus, searchKeyword]
  );

  const stats = useMemo(() => {
    const total = assets.length;
    const insured = assets.filter(a => a.status === 'insured').length;
    const uninsured = assets.filter(a => a.status === 'uninsured').length;
    const keyAssets = assets.filter(a => a.isKeyAsset).length;
    const totalValue = assets.reduce((sum, a) => sum + a.purchasePrice, 0);
    return { total, insured, uninsured, keyAssets, totalValue };
  }, [assets]);

  const handleToggleKey = (assetId: string, e) => {
    e.stopPropagation();
    toggleKeyAsset(assetId);
    const asset = assets.find(a => a.id === assetId);
    if (asset) {
      console.log('[Assets] 切换重点保障:', asset.name, !asset.isKeyAsset);
    }
  };

  const handleRefresh = () => {
    console.log('[Assets] 刷新列表');
    setTimeout(() => Taro.stopPullDownRefresh(), 500);
  };

  return (
    <View className={styles.page}>
      <View className={styles.searchBar}>
        <View className={styles.searchInputWrap}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索资产名称/品牌/编号"
            value={searchKeyword}
            onInput={(e) => setSearchKeyword(e.detail.value)}
          />
        </View>

        <View className={styles.filterSection}>
          <Text className={styles.filterLabel}>资产类别</Text>
          <ScrollView className={styles.filterTabs} scrollX>
            {categoryOptions.map(opt => (
              <View
                key={opt.value}
                className={classnames(styles.filterTab, localCategory === opt.value && styles.active)}
                onClick={() => handleCategoryChange(opt.value)}
              >
                <Text>{opt.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View className={styles.filterSection}>
          <Text className={styles.filterLabel}>投保状态</Text>
          <ScrollView className={styles.filterTabs} scrollX>
            {statusOptions.map(opt => (
              <View
                key={opt.value}
                className={classnames(styles.filterTab, localStatus === opt.value && styles.active)}
                onClick={() => handleStatusChange(opt.value)}
              >
                <Text>{opt.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>

      <View className={styles.statCards}>
        <StatCard
          label="资产总数"
          value={stats.total}
          subText={`总价值 ¥${formatCurrency(stats.totalValue)}`}
          icon="asset"
          theme="primary"
        />
        <StatCard
          label="已投保"
          value={stats.insured}
          subText="保障中的资产"
          icon="check"
          theme="success"
        />
        <StatCard
          label="未投保"
          value={stats.uninsured}
          subText="需要尽快办理"
          icon="warning"
          theme="warning"
        />
        <StatCard
          label="重点保障"
          value={stats.keyAssets}
          subText="高价值资产"
          icon="policy"
          theme="purple"
        />
      </View>

      <ScrollView
        className={styles.listArea}
        scrollY
        onPullDownRefresh={handleRefresh}
      >
        {filteredAssets.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📦</Text>
            <Text className={styles.emptyText}>暂无符合条件的资产</Text>
          </View>
        ) : (
          filteredAssets.map(asset => (
            <View key={asset.id}>
              <AssetCard asset={asset} />
              <View style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -16, marginBottom: 16, paddingRight: 8 }}>
                <Button
                  className={classnames(styles.toggleKeyBtn, asset.isKeyAsset && styles.active)}
                  onClick={(e) => handleToggleKey(asset.id, e)}
                >
                  {asset.isKeyAsset ? '⭐ 已标记重点' : '☆ 标记重点保障'}
                </Button>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default AssetsPage;
