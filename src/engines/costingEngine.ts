import { MedicalCase, Department } from '../models';
import { OverheadAllocationResult } from './overheadAllocator';

export interface CaseCostResult {
  caseId: string;
  drgCode: string;
  drgName: string;
  departmentId: string;
  departmentName: string;
  directLaborCost: number;
  directMaterialCost: number;
  equipmentCost: number;
  allocatedOverhead: number;
  totalCost: number;
  costPerDay: number;
  revenue: number;
  profitMargin: number;
  los: number;
}

export interface DeptCostSummary {
  departmentId: string;
  departmentName: string;
  totalCases: number;
  totalCost: number;
  totalRevenue: number;
  avgCostPerCase: number;
  avgProfitMargin: number;
  cases: CaseCostResult[];
}

export function runActivityBasedCosting(
  cases: MedicalCase[],
  departments: Department[],
  overheadAllocations: OverheadAllocationResult[]
): { caseResults: CaseCostResult[]; deptSummaries: DeptCostSummary[] } {
  const deptOverheadMap = new Map<string, number>();
  for (const alloc of overheadAllocations) {
    deptOverheadMap.set(alloc.departmentId, alloc.allocatedOverhead);
  }

  const deptNameMap = new Map<string, string>();
  for (const dept of departments) {
    deptNameMap.set(dept.id, dept.name);
  }

  const deptCaseCount = new Map<string, number>();
  for (const c of cases) {
    deptCaseCount.set(c.departmentId, (deptCaseCount.get(c.departmentId) || 0) + 1);
  }

  const caseResults: CaseCostResult[] = [];
  for (const c of cases) {
    const deptOverhead = deptOverheadMap.get(c.departmentId) || 0;
    const deptCases = deptCaseCount.get(c.departmentId) || 1;
    const allocatedOverhead = deptOverhead / deptCases;
    const totalCost =
      c.costs.labor +
      c.costs.material +
      c.costs.equipment +
      allocatedOverhead;
    const costPerDay = c.los > 0 ? totalCost / c.los : totalCost;
    const profitMargin = c.revenue > 0 ? (c.revenue - totalCost) / c.revenue : 0;
    caseResults.push({
      caseId: c.caseId,
      drgCode: c.drgCode,
      drgName: c.drgName,
      departmentId: c.departmentId,
      departmentName: deptNameMap.get(c.departmentId) || c.departmentId,
      directLaborCost: c.costs.labor,
      directMaterialCost: c.costs.material,
      equipmentCost: c.costs.equipment,
      allocatedOverhead: Math.round(allocatedOverhead * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      costPerDay: Math.round(costPerDay * 100) / 100,
      revenue: c.revenue,
      profitMargin: Math.round(profitMargin * 10000) / 10000,
      los: c.los,
    });
  }

  const deptSummaries: DeptCostSummary[] = [];
  const deptMap = new Map<string, CaseCostResult[]>();
  for (const cr of caseResults) {
    if (!deptMap.has(cr.departmentId)) deptMap.set(cr.departmentId, []);
    deptMap.get(cr.departmentId)!.push(cr);
  }
  for (const [deptId, deptCases] of deptMap) {
    const totalCost = deptCases.reduce((sum, c) => sum + c.totalCost, 0);
    const totalRevenue = deptCases.reduce((sum, c) => sum + c.revenue, 0);
    deptSummaries.push({
      departmentId: deptId,
      departmentName: deptCases[0].departmentName,
      totalCases: deptCases.length,
      totalCost: Math.round(totalCost * 100) / 100,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      avgCostPerCase: Math.round((totalCost / deptCases.length) * 100) / 100,
      avgProfitMargin:
        deptCases.length > 0
          ? Math.round(
              (deptCases.reduce((sum, c) => sum + c.profitMargin, 0) / deptCases.length) *
                10000
            ) / 10000
          : 0,
      cases: deptCases,
    });
  }

  return { caseResults, deptSummaries };
}