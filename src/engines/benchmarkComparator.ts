import { DRGBenchmark, DepartmentBenchmark } from '../models';
import { CaseCostResult, DeptCostSummary } from './costingEngine';

export type CostDiffDirection = 'above' | 'below' | 'aligned';

export interface DRGCostDiff {
  drgCode: string;
  drgName: string;
  caseCount: number;
  localAvgCost: number;
  benchmarkCost: number;
  absoluteDiff: number;
  relativeDiffPct: number;
  direction: CostDiffDirection;
  primaryCostDriver: 'labor' | 'material' | 'equipment' | 'overhead';
}

export interface DeptCostDiff {
  departmentId: string;
  departmentName: string;
  localAvgCostPerCase: number;
  benchmarkCostPerCase: number;
  absoluteDiff: number;
  relativeDiffPct: number;
  direction: CostDiffDirection;
  caseCount: number;
  drgDiffs: DRGCostDiff[];
}

export function compareWithDRGBenchmark(
  caseResults: CaseCostResult[],
  benchmarks: DRGBenchmark[]
): DRGCostDiff[] {
  const drgMap = new Map<string, CaseCostResult[]>();
  for (const cr of caseResults) {
    if (!drgMap.has(cr.drgCode)) drgMap.set(cr.drgCode, []);
    drgMap.get(cr.drgCode)!.push(cr);
  }

  const benchmarkMap = new Map<string, DRGBenchmark>();
  for (const b of benchmarks) {
    benchmarkMap.set(b.drgCode, b);
  }

  const diffs: DRGCostDiff[] = [];
  for (const [drgCode, crs] of drgMap) {
    const benchmark = benchmarkMap.get(drgCode);
    const localAvgCost = crs.reduce((s, c) => s + c.totalCost, 0) / crs.length;
    if (!benchmark) continue;
    const absDiff = localAvgCost - benchmark.avgCost;
    const relPct = benchmark.avgCost !== 0 ? (absDiff / benchmark.avgCost) * 100 : 0;

    const laborAvg = crs.reduce((s, c) => s + c.directLaborCost, 0) / crs.length;
    const materialAvg = crs.reduce((s, c) => s + c.directMaterialCost, 0) / crs.length;
    const equipAvg = crs.reduce((s, c) => s + c.equipmentCost, 0) / crs.length;
    const overheadAvg = crs.reduce((s, c) => s + c.allocatedOverhead, 0) / crs.length;
    const maxCost = Math.max(laborAvg, materialAvg, equipAvg, overheadAvg);
    let primaryDriver: 'labor' | 'material' | 'equipment' | 'overhead' = 'labor';
    if (maxCost === materialAvg) primaryDriver = 'material';
    else if (maxCost === equipAvg) primaryDriver = 'equipment';
    else if (maxCost === overheadAvg) primaryDriver = 'overhead';

    diffs.push({
      drgCode,
      drgName: crs[0].drgName || benchmark.drgName,
      caseCount: crs.length,
      localAvgCost: Math.round(localAvgCost * 100) / 100,
      benchmarkCost: benchmark.avgCost,
      absoluteDiff: Math.round(absDiff * 100) / 100,
      relativeDiffPct: Math.round(relPct * 100) / 100,
      direction: relPct > 5 ? 'above' : relPct < -5 ? 'below' : 'aligned',
      primaryCostDriver: primaryDriver,
    });
  }

  return diffs.sort((a, b) => b.relativeDiffPct - a.relativeDiffPct);
}

export function compareWithDeptBenchmark(
  deptSummaries: DeptCostSummary[],
  benchmarks: DepartmentBenchmark[]
): DeptCostDiff[] {
  const benchmarkMap = new Map<string, DepartmentBenchmark>();
  for (const b of benchmarks) {
    benchmarkMap.set(b.departmentType, b);
  }

  const diffs: DeptCostDiff[] = [];
  for (const ds of deptSummaries) {
    // For simplicity, use overall avg as benchmark key
    const avgBenchmark = benchmarks.length > 0
      ? benchmarks.reduce((s, b) => s + b.avgCostPerCase, 0) / benchmarks.length
      : ds.avgCostPerCase;
    const absDiff = ds.avgCostPerCase - avgBenchmark;
    const relPct = avgBenchmark !== 0 ? (absDiff / avgBenchmark) * 100 : 0;
    diffs.push({
      departmentId: ds.departmentId,
      departmentName: ds.departmentName,
      localAvgCostPerCase: ds.avgCostPerCase,
      benchmarkCostPerCase: Math.round(avgBenchmark * 100) / 100,
      absoluteDiff: Math.round(absDiff * 100) / 100,
      relativeDiffPct: Math.round(relPct * 100) / 100,
      direction: relPct > 5 ? 'above' : relPct < -5 ? 'below' : 'aligned',
      caseCount: ds.totalCases,
      drgDiffs: [],
    });
  }

  return diffs.sort((a, b) => b.relativeDiffPct - a.relativeDiffPct);
}