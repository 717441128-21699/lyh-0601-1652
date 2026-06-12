import React, { useMemo, useState } from 'react';
import { View, Text, Input, ScrollView, Button, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import type { Policy, PolicyStatus } from '@/types';
import PolicyCard from '@/components/PolicyCard';
import { useInsuranceStore } from '@/store';
import { generatePolicyNo, getPolicyStatus } from '@/utils';
import styles from './index.module.scss';

const statusOptions: Array<{ value: string; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '保障中' },
  { value: 'expiring', label: '即将到期' },
  { value: 'expired', label: '已过期' }
];

const PoliciesPage: React.FC = () => {
  const {
    policies,
    selectedStatus,
    searchKeyword,
    setSelectedStatus,
    setSearchKeyword,
    getFilteredPolicies,
    addPolicy
  } = useInsuranceStore();

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    insuranceCompany: '',
    insuranceType: '',
    coverageAmount: '',
    premium: '',
    startDate: dayjs().format('YYYY-MM-DD'),
    endDate: dayjs().add(1, 'year').format('YYYY-MM-DD'),
    remark: ''
  });

  const filteredPolicies = useMemo(() => getFilteredPolicies(), [policies, selectedStatus, searchKeyword]);

  const stats = useMemo(() => {
    const active = policies.filter(p => p.status === 'active').length;
    const expiring = policies.filter(p => p.status === 'expiring').length;
    const expired = policies.filter(p => p.status === 'expired').length;
    const totalCoverage = policies.reduce((sum, p) => sum + p.coverageAmount, 0);
    return { active, expiring, expired, totalCoverage };
  }, [policies]);

  const handleSubmit = () => {
    if (!formData.insuranceCompany || !formData.insuranceType || !formData.coverageAmount || !formData.premium) {
      Taro.showToast({ title: '请填写必填项', icon: 'none' });
      return;
    }
    const newPolicy: Policy = {
      id: `pol-${Date.now()}`,
      policyNo: generatePolicyNo(),
      insuranceCompany: formData.insuranceCompany,
      insuranceType: formData.insuranceType,
      coverageAmount: Number(formData.coverageAmount),
      premium: Number(formData.premium),
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: getPolicyStatus(formData.endDate),
      assetIds: [],
      remark: formData.remark,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    };
    addPolicy(newPolicy);
    setShowModal(false);
    setFormData({
      insuranceCompany: '',
      insuranceType: '',
      coverageAmount: '',
      premium: '',
      startDate: dayjs().format('YYYY-MM-DD'),
      endDate: dayjs().add(1, 'year').format('YYYY-MM-DD'),
      remark: ''
    });
    Taro.showToast({ title: '新增成功', icon: 'success' });
    console.log('[Policies] 新增保单:', newPolicy.policyNo);
  };

  const handleRefresh = () => {
    console.log('[Policies] 刷新列表');
    setTimeout(() => Taro.stopPullDownRefresh(), 500);
  };

  return (
    <View className={styles.page}>
      <View className={styles.searchBar}>
        <View className={styles.searchInputWrap}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索保单号/保险公司/险种"
            value={searchKeyword}
            onInput={(e) => setSearchKeyword(e.detail.value)}
          />
        </View>
        <ScrollView className={styles.filterTabs} scrollX>
          {statusOptions.map(opt => (
            <View
              key={opt.value}
              className={classnames(styles.filterTab, selectedStatus === opt.value && styles.active)}
              onClick={() => setSelectedStatus(opt.value)}
            >
              <Text>{opt.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.statRow}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{stats.active}</Text>
          <Text className={styles.statLabel}>保障中</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue} style={{ color: '#ff7d00' }}>{stats.expiring}</Text>
          <Text className={styles.statLabel}>即将到期</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue} style={{ color: '#f53f3f' }}>{stats.expired}</Text>
          <Text className={styles.statLabel}>已过期</Text>
        </View>
      </View>

      <ScrollView
        className={styles.listArea}
        scrollY
        onPullDownRefresh={handleRefresh}
      >
        {filteredPolicies.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyText}>暂无保单数据</Text>
          </View>
        ) : (
          filteredPolicies.map(policy => (
            <PolicyCard key={policy.id} policy={policy} />
          ))
        )}
      </ScrollView>

      <View className={styles.fab} onClick={() => setShowModal(true)}>
        <Text className={styles.fabIcon}>+</Text>
      </View>

      {showModal && (
        <View className={styles.modalMask} onClick={() => setShowModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>新增保单</Text>
              <View className={styles.closeBtn} onClick={() => setShowModal(false)}>
                <Text>✕</Text>
              </View>
            </View>
            <View className={styles.modalBody}>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>保险公司 *</Text>
                <Input
                  className={styles.formInput}
                  placeholder="请输入保险公司名称"
                  value={formData.insuranceCompany}
                  onInput={(e) => setFormData({ ...formData, insuranceCompany: e.detail.value })}
                />
              </View>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>险种名称 *</Text>
                <Input
                  className={styles.formInput}
                  placeholder="如：企业财产综合险"
                  value={formData.insuranceType}
                  onInput={(e) => setFormData({ ...formData, insuranceType: e.detail.value })}
                />
              </View>
              <View className={styles.formRow}>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>保额 (元) *</Text>
                  <Input
                    className={styles.formInput}
                    type="digit"
                    placeholder="请输入保额"
                    value={formData.coverageAmount}
                    onInput={(e) => setFormData({ ...formData, coverageAmount: e.detail.value })}
                  />
                </View>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>保费 (元) *</Text>
                  <Input
                    className={styles.formInput}
                    type="digit"
                    placeholder="请输入保费"
                    value={formData.premium}
                    onInput={(e) => setFormData({ ...formData, premium: e.detail.value })}
                  />
                </View>
              </View>
              <View className={styles.formRow}>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>起保日期</Text>
                  <Input
                    className={styles.formInput}
                    type="text"
                    placeholder="YYYY-MM-DD"
                    value={formData.startDate}
                    onInput={(e) => setFormData({ ...formData, startDate: e.detail.value })}
                  />
                </View>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>到期日期</Text>
                  <Input
                    className={styles.formInput}
                    type="text"
                    placeholder="YYYY-MM-DD"
                    value={formData.endDate}
                    onInput={(e) => setFormData({ ...formData, endDate: e.detail.value })}
                  />
                </View>
              </View>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>备注说明</Text>
                <Textarea
                  className={styles.formTextarea}
                  placeholder="请输入备注信息（选填）"
                  value={formData.remark}
                  onInput={(e) => setFormData({ ...formData, remark: e.detail.value })}
                />
              </View>
            </View>
            <View className={styles.modalFooter}>
              <Button className={styles.submitBtn} onClick={handleSubmit}>
                确认新增
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default PoliciesPage;
