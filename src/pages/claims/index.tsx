import React, { useMemo, useState } from 'react';
import { View, Text, Input, ScrollView, Button, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import type { Claim } from '@/types';
import ClaimCard from '@/components/ClaimCard';
import { useInsuranceStore } from '@/store';
import { generateClaimNo, formatCurrency } from '@/utils';
import styles from './index.module.scss';

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待受理' },
  { value: 'processing', label: '处理中' },
  { value: 'approved', label: '已核定' },
  { value: 'completed', label: '已完成' },
  { value: 'rejected', label: '已驳回' }
];

const ClaimsPage: React.FC = () => {
  const {
    claims,
    selectedStatus,
    searchKeyword,
    setSelectedStatus,
    setSearchKeyword,
    getFilteredClaims,
    addClaim
  } = useInsuranceStore();

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    policyId: '',
    policyNo: '',
    assetId: '',
    assetName: '',
    incidentTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    reportTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    lossDescription: '',
    claimAmount: '',
    remark: ''
  });

  const filteredClaims = useMemo(
    () => getFilteredClaims(),
    [claims, selectedStatus, searchKeyword]
  );

  const stats = useMemo(() => {
    const total = claims.length;
    const pending = claims.filter(c => c.status === 'pending').length;
    const processing = claims.filter(c => c.status === 'processing' || c.status === 'approved').length;
    const completed = claims.filter(c => c.status === 'completed').length;
    const totalClaim = claims.reduce((sum, c) => sum + c.claimAmount, 0);
    const totalReceived = claims.reduce((sum, c) => sum + c.receivedAmount, 0);
    return { total, pending, processing, completed, totalClaim, totalReceived };
  }, [claims]);

  const handleSubmit = () => {
    if (!formData.assetName || !formData.lossDescription || !formData.claimAmount) {
      Taro.showToast({ title: '请填写必填项', icon: 'none' });
      return;
    }
    const newClaim: Claim = {
      id: `clm-${Date.now()}`,
      claimNo: generateClaimNo(),
      policyId: formData.policyId || 'pol-001',
      policyNo: formData.policyNo || 'POL202501150001',
      assetId: formData.assetId || 'ast-001',
      assetName: formData.assetName,
      incidentTime: formData.incidentTime,
      reportTime: formData.reportTime,
      lossDescription: formData.lossDescription,
      sitePhotos: [],
      claimAmount: Number(formData.claimAmount),
      receivedAmount: 0,
      status: 'pending',
      remark: formData.remark,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    };
    addClaim(newClaim);
    setShowModal(false);
    setFormData({
      policyId: '',
      policyNo: '',
      assetId: '',
      assetName: '',
      incidentTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      reportTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      lossDescription: '',
      claimAmount: '',
      remark: ''
    });
    Taro.showToast({ title: '登记成功', icon: 'success' });
    console.log('[Claims] 新增理赔登记:', newClaim.claimNo);
  };

  const handleRefresh = () => {
    console.log('[Claims] 刷新列表');
    setTimeout(() => Taro.stopPullDownRefresh(), 500);
  };

  return (
    <View className={styles.page}>
      <View className={styles.searchBar}>
        <View className={styles.searchInputWrap}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索理赔号/保单号/资产名称"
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
          <Text className={styles.statValue} style={{ color: '#165DFF' }}>{stats.total}</Text>
          <Text className={styles.statLabel}>理赔总数</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue} style={{ color: '#ff7d00' }}>{stats.pending + stats.processing}</Text>
          <Text className={styles.statLabel}>处理中</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue} style={{ color: '#00b42a' }}>¥{formatCurrency(stats.totalReceived)}</Text>
          <Text className={styles.statLabel}>已赔付</Text>
        </View>
      </View>

      <ScrollView
        className={styles.listArea}
        scrollY
        onPullDownRefresh={handleRefresh}
      >
        {filteredClaims.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyText}>暂无理赔记录</Text>
          </View>
        ) : (
          filteredClaims.map(claim => (
            <ClaimCard key={claim.id} claim={claim} />
          ))
        )}
      </ScrollView>

      <View className={styles.fab} onClick={() => setShowModal(true)}>
        <Text className={styles.fabIcon}>📝</Text>
      </View>

      {showModal && (
        <View className={styles.modalMask} onClick={() => setShowModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>理赔登记</Text>
              <View className={styles.closeBtn} onClick={() => setShowModal(false)}>
                <Text>✕</Text>
              </View>
            </View>
            <View className={styles.modalBody}>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>资产名称 *</Text>
                <Input
                  className={styles.formInput}
                  placeholder="请输入受损资产名称"
                  value={formData.assetName}
                  onInput={(e) => setFormData({ ...formData, assetName: e.detail.value })}
                />
              </View>
              <View className={styles.formRow}>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>保单号</Text>
                  <Input
                    className={styles.formInput}
                    placeholder="关联保单号（选填）"
                    value={formData.policyNo}
                    onInput={(e) => setFormData({ ...formData, policyNo: e.detail.value })}
                  />
                </View>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>理赔金额 (元) *</Text>
                  <Input
                    className={styles.formInput}
                    type="digit"
                    placeholder="预估理赔金额"
                    value={formData.claimAmount}
                    onInput={(e) => setFormData({ ...formData, claimAmount: e.detail.value })}
                  />
                </View>
              </View>
              <View className={styles.formRow}>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>事故时间</Text>
                  <Input
                    className={styles.formInput}
                    placeholder="YYYY-MM-DD HH:mm:ss"
                    value={formData.incidentTime}
                    onInput={(e) => setFormData({ ...formData, incidentTime: e.detail.value })}
                  />
                </View>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>报案时间</Text>
                  <Input
                    className={styles.formInput}
                    placeholder="YYYY-MM-DD HH:mm:ss"
                    value={formData.reportTime}
                    onInput={(e) => setFormData({ ...formData, reportTime: e.detail.value })}
                  />
                </View>
              </View>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>损失说明 *</Text>
                <Textarea
                  className={styles.formTextarea}
                  placeholder="请详细描述事故经过和损失情况"
                  value={formData.lossDescription}
                  onInput={(e) => setFormData({ ...formData, lossDescription: e.detail.value })}
                />
              </View>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>备注</Text>
                <Textarea
                  className={styles.formTextarea}
                  placeholder="其他说明信息（选填）"
                  value={formData.remark}
                  onInput={(e) => setFormData({ ...formData, remark: e.detail.value })}
                />
              </View>
            </View>
            <View className={styles.modalFooter}>
              <Button className={styles.submitBtn} onClick={handleSubmit}>
                提交登记
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default ClaimsPage;
