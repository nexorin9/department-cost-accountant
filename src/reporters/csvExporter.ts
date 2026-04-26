import * as fs from 'fs';
import * as path from 'path';
import { CaseCostResult } from '../engines/costingEngine';
import { DRGCostDiff, DeptCostDiff } from '../engines/benchmarkComparator';

// Ensure output directory exists before writing
function ensureDir(filePath: string): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function exportCaseCostsToCSV(cases: CaseCostResult[], outputPath: string): void {
  ensureDir(outputPath);
  const header = 'case_id,drg_code,drg_name,department_id,department_name,los,labor_cost,material_cost,equipment_cost,allocated_overhead,total_cost,cost_per_day,revenue,profit_margin,direction';
  const rows = cases.map(c => [
    c.caseId, c.drgCode, `"${c.drgName}"`, c.departmentId, `"${c.departmentName}"`,
    c.los, c.directLaborCost, c.directMaterialCost, c.equipmentCost,
    c.allocatedOverhead, c.totalCost, c.costPerDay, c.revenue,
    (c.profitMargin * 100).toFixed(2) + '%',
    c.profitMargin >= 0 ? '盈利' : '亏损'
  ].join(','));
  fs.writeFileSync(outputPath, [header, ...rows].join('\n'), 'utf-8');
  console.log(`Case costs exported to: ${outputPath}`);
}

export function exportDRGDiffsToCSV(diffs: DRGCostDiff[], outputPath: string): void {
  ensureDir(outputPath);
  const header = 'drg_code,drg_name,case_count,local_avg_cost,benchmark_cost,absolute_diff,relative_diff_pct,direction,primary_cost_driver';
  const rows = diffs.map(d => [
    d.drgCode, `"${d.drgName}"`, d.caseCount,
    d.localAvgCost, d.benchmarkCost, d.absoluteDiff, d.relativeDiffPct + '%',
    d.direction === 'above' ? '高于标杆' : d.direction === 'below' ? '低于标杆' : '持平',
    d.primaryCostDriver
  ].join(','));
  fs.writeFileSync(outputPath, [header, ...rows].join('\n'), 'utf-8');
  console.log(`DRG diffs exported to: ${outputPath}`);
}

export function exportDeptDiffsToCSV(diffs: DeptCostDiff[], outputPath: string): void {
  ensureDir(outputPath);
  const header = 'department_id,department_name,case_count,local_avg_cost_per_case,benchmark_cost_per_case,absolute_diff,relative_diff_pct,direction';
  const rows = diffs.map(d => [
    d.departmentId, `"${d.departmentName}"`, d.caseCount,
    d.localAvgCostPerCase, d.benchmarkCostPerCase, d.absoluteDiff, d.relativeDiffPct + '%',
    d.direction === 'above' ? '高于标杆' : d.direction === 'below' ? '低于标杆' : '持平'
  ].join(','));
  fs.writeFileSync(outputPath, [header, ...rows].join('\n'), 'utf-8');
  console.log(`Dept diffs exported to: ${outputPath}`);
}