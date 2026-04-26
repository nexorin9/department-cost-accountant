import { Department } from '../models';
import { CostConfig } from '../loaders/configLoader';

export interface OverheadAllocationResult {
  departmentId: string;
  departmentName: string;
  allocatedOverhead: number;
  allocationBasis: string;
  coefficient: number;
  originalPool: number;
}

export function allocateOverhead(
  departments: Department[],
  config: CostConfig
): OverheadAllocationResult[] {
  const results: OverheadAllocationResult[] = [];
  const totalPool = config.indirectCostPool;

  const overheadRules = config.overheadAllocationRules || {};
  const primaryRule = overheadRules['__primary__'] || 'by_revenue';

  let totalWeight = 0;
  const weights: number[] = [];

  for (const dept of departments) {
    let weight = 0;
    switch (primaryRule) {
      case 'by_revenue':
        weight = dept.annualRevenue || 1;
        break;
      case 'by_staff':
        weight = dept.staffCount || 1;
        break;
      case 'by_beds':
        weight = dept.bedCount || 1;
        break;
      default:
        weight = dept.annualRevenue || 1;
    }
    weights.push(weight);
    totalWeight += weight;
  }

  for (let i = 0; i < departments.length; i++) {
    const dept = departments[i];
    const proportion = totalWeight > 0 ? weights[i] / totalWeight : 1 / departments.length;
    const allocated = totalPool * proportion;
    results.push({
      departmentId: dept.id,
      departmentName: dept.name,
      allocatedOverhead: Math.round(allocated * 100) / 100,
      allocationBasis: primaryRule,
      coefficient: Math.round(proportion * 10000) / 10000,
      originalPool: totalPool,
    });
  }

  return results;
}