export type PolicyStatus = 'active' | 'expiring' | 'expired';
export type AssetCategory = 'equipment' | 'vehicle' | 'valuables';
export type ClaimStatus = 'pending' | 'processing' | 'approved' | 'rejected' | 'completed';

export interface Policy {
  id: string;
  policyNo: string;
  insuranceCompany: string;
  insuranceType: string;
  coverageAmount: number;
  premium: number;
  startDate: string;
  endDate: string;
  status: PolicyStatus;
  contractPhoto?: string;
  assetIds: string[];
  remark?: string;
  createdAt: string;
}

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  brand: string;
  model: string;
  serialNo: string;
  purchasePrice: number;
  purchaseDate: string;
  department: string;
  responsible: string;
  isKeyAsset: boolean;
  policyId?: string;
  status: 'insured' | 'uninsured';
  remark?: string;
}

export interface Claim {
  id: string;
  claimNo: string;
  policyId: string;
  policyNo: string;
  assetId: string;
  assetName: string;
  incidentTime: string;
  reportTime: string;
  lossDescription: string;
  sitePhotos: string[];
  claimAmount: number;
  receivedAmount: number;
  status: ClaimStatus;
  remark?: string;
  createdAt: string;
}

export interface CategoryStat {
  category: AssetCategory;
  categoryName: string;
  policyCount: number;
  totalPremium: number;
  totalCoverage: number;
  assetCount: number;
}

export interface ClaimStat {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  totalClaimAmount: number;
  totalReceivedAmount: number;
}
