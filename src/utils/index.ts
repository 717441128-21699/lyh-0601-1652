import dayjs from 'dayjs';
import type { PolicyStatus, AssetCategory, ClaimStatus } from '@/types';

export const formatCurrency = (amount: number): string => {
  if (amount >= 10000) {
    return `${(amount / 10000).toFixed(2)}万`;
  }
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const formatDate = (date: string): string => {
  return dayjs(date).format('YYYY-MM-DD');
};

export const formatDateTime = (date: string): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
};

export const getDaysRemaining = (endDate: string): number => {
  const now = dayjs().startOf('day');
  const end = dayjs(endDate).startOf('day');
  return end.diff(now, 'day');
};

export const getPolicyStatus = (endDate: string): PolicyStatus => {
  const days = getDaysRemaining(endDate);
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring';
  return 'active';
};

export const getPolicyStatusText = (status: PolicyStatus): string => {
  const map: Record<PolicyStatus, string> = {
    active: '保障中',
    expiring: '即将到期',
    expired: '已过期'
  };
  return map[status];
};

export const getAssetCategoryText = (category: AssetCategory): string => {
  const map: Record<AssetCategory, string> = {
    equipment: '设备',
    vehicle: '车辆',
    valuables: '贵重物品'
  };
  return map[category];
};

export const getClaimStatusText = (status: ClaimStatus): string => {
  const map: Record<ClaimStatus, string> = {
    pending: '待受理',
    processing: '处理中',
    approved: '已核定',
    rejected: '已驳回',
    completed: '已完成'
  };
  return map[status];
};

export const generatePolicyNo = (): string => {
  const now = dayjs();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `POL${now.format('YYYYMMDD')}${random}`;
};

export const generateClaimNo = (): string => {
  const now = dayjs();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `CLM${now.format('YYYYMMDD')}${random}`;
};
