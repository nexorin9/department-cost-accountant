export type AllocationRule = 'by_revenue' | 'by_staff' | 'by_beds' | 'by_cases' | 'fixed';

export interface CostDriver {
  resourceType: 'labor' | 'material' | 'equipment' | 'overhead';
  allocationRule: AllocationRule;
  coefficient: number;
  description: string;
}

export interface ActivityCostCenter {
  id: string;
  name: string;
  costDrivers: CostDriver[];
}