import { create } from 'zustand';
import type { Policy, Asset, Claim, CategoryStat, ClaimStat } from '@/types';
import { mockPolicies } from '@/data/policies';
import { mockAssets } from '@/data/assets';
import { mockClaims } from '@/data/claims';
import { getPolicyStatus, getAssetCategoryText } from '@/utils';

interface InsuranceStore {
  policies: Policy[];
  assets: Asset[];
  claims: Claim[];
  selectedCategory: string;
  selectedStatus: string;
  searchKeyword: string;
  setSelectedCategory: (c: string) => void;
  setSelectedStatus: (s: string) => void;
  setSearchKeyword: (k: string) => void;
  addPolicy: (policy: Policy) => void;
  addClaim: (claim: Claim) => void;
  toggleKeyAsset: (assetId: string) => void;
  getFilteredPolicies: () => Policy[];
  getFilteredAssets: () => Asset[];
  getFilteredClaims: () => Claim[];
  getExpiringPolicies: (days?: number) => Policy[];
  getUninsuredAssets: () => Asset[];
  getCategoryStats: () => CategoryStat[];
  getClaimStats: () => ClaimStat;
}

export const useInsuranceStore = create<InsuranceStore>((set, get) => ({
  policies: mockPolicies,
  assets: mockAssets,
  claims: mockClaims,
  selectedCategory: 'all',
  selectedStatus: 'all',
  searchKeyword: '',

  setSelectedCategory: (c) => set({ selectedCategory: c }),
  setSelectedStatus: (s) => set({ selectedStatus: s }),
  setSearchKeyword: (k) => set({ searchKeyword: k }),

  addPolicy: (policy) => {
    const updatedAssets = [...get().assets];
    policy.assetIds.forEach((assetId) => {
      const idx = updatedAssets.findIndex((a) => a.id === assetId);
      if (idx !== -1) {
        updatedAssets[idx] = {
          ...updatedAssets[idx],
          policyId: policy.id,
          status: 'insured'
        };
      }
    });
    set({ policies: [policy, ...get().policies], assets: updatedAssets });
  },

  addClaim: (claim) => {
    set({ claims: [claim, ...get().claims] });
  },

  toggleKeyAsset: (assetId) => {
    set({
      assets: get().assets.map((a) =>
        a.id === assetId ? { ...a, isKeyAsset: !a.isKeyAsset } : a
      )
    });
  },

  getFilteredPolicies: () => {
    const { policies, selectedStatus, searchKeyword } = get();
    return policies.filter((p) => {
      if (selectedStatus !== 'all' && p.status !== selectedStatus) return false;
      if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        return (
          p.policyNo.toLowerCase().includes(keyword) ||
          p.insuranceCompany.toLowerCase().includes(keyword) ||
          p.insuranceType.toLowerCase().includes(keyword)
        );
      }
      return true;
    });
  },

  getFilteredAssets: () => {
    const { assets, selectedCategory, selectedStatus, searchKeyword } = get();
    return assets.filter((a) => {
      if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
      if (selectedStatus !== 'all') {
        if (selectedStatus === 'key' && !a.isKeyAsset) return false;
        if (selectedStatus !== 'key' && a.status !== selectedStatus) return false;
      }
      if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        return (
          a.name.toLowerCase().includes(keyword) ||
          a.brand.toLowerCase().includes(keyword) ||
          a.serialNo.toLowerCase().includes(keyword)
        );
      }
      return true;
    });
  },

  getFilteredClaims: () => {
    const { claims, selectedStatus, searchKeyword } = get();
    return claims.filter((c) => {
      if (selectedStatus !== 'all' && c.status !== selectedStatus) return false;
      if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        return (
          c.claimNo.toLowerCase().includes(keyword) ||
          c.assetName.toLowerCase().includes(keyword) ||
          c.policyNo.toLowerCase().includes(keyword)
        );
      }
      return true;
    });
  },

  getExpiringPolicies: (days = 30) => {
    const { policies } = get();
    return policies
      .filter((p) => {
        const status = getPolicyStatus(p.endDate);
        return status === 'expiring' || status === 'expired';
      })
      .sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());
  },

  getUninsuredAssets: () => {
    return get().assets.filter((a) => a.status === 'uninsured');
  },

  getCategoryStats: () => {
    const { policies, assets } = get();
    const categories: Array<{ key: 'equipment' | 'vehicle' | 'valuables'; name: string }> = [
      { key: 'equipment', name: '设备' },
      { key: 'vehicle', name: '车辆' },
      { key: 'valuables', name: '贵重物品' }
    ];

    return categories.map(({ key, name }) => {
      const categoryAssets = assets.filter((a) => a.category === key);
      const categoryPolicyIds = new Set(categoryAssets.filter((a) => a.policyId).map((a) => a.policyId!));
      const categoryPolicies = policies.filter((p) => categoryPolicyIds.has(p.id));

      return {
        category: key,
        categoryName: name,
        policyCount: categoryPolicies.length,
        totalPremium: categoryPolicies.reduce((sum, p) => sum + p.premium, 0),
        totalCoverage: categoryPolicies.reduce((sum, p) => sum + p.coverageAmount, 0),
        assetCount: categoryAssets.length
      };
    });
  },

  getClaimStats: () => {
    const { claims } = get();
    return {
      total: claims.length,
      pending: claims.filter((c) => c.status === 'pending').length,
      processing: claims.filter((c) => c.status === 'processing' || c.status === 'approved').length,
      completed: claims.filter((c) => c.status === 'completed').length,
      totalClaimAmount: claims.reduce((sum, c) => sum + c.claimAmount, 0),
      totalReceivedAmount: claims.reduce((sum, c) => sum + c.receivedAmount, 0)
    };
  }
}));
