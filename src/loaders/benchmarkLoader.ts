import { loadCSV } from './csvLoader';
import { loadExcelSheet } from './excelLoader';
import { DRGBenchmark, DepartmentBenchmark } from '../models';
import * as path from 'path';

export async function loadDRGBenchmarks(dataDir: string): Promise<DRGBenchmark[]> {
  const csvPath = path.join(dataDir, 'drg_benchmarks.csv');
  const xlsxPath = path.join(dataDir, 'drg_benchmarks.xlsx');
  let rows: Record<string, string>[];
  try {
    rows = await loadCSV<Record<string, string>>(csvPath);
  } catch {
    rows = await loadExcelSheet<Record<string, string>>(xlsxPath, 'drg_benchmarks');
  }
  return rows.map((row) => ({
    drgCode: row.drg_code || row.drgCode || row['DRG编码'] || row['drgCode'] || '',
    drgName: row.drg_name || row.drgName || row['DRG名称'] || row['drgName'] || '',
    avgCost: parseFloat(row.avg_cost || row.avgCost || row['组均费用'] || row['avgCost'] || '0'),
    avgLOS: parseFloat(row.avg_los || row.avgLOS || row['平均住院日'] || row['avgLOS'] || '1'),
    region: row.region || row.region || row['地区'] || '全国',
    year: parseInt(row.year || row.year || row['年份'] || '2024', 10),
    source: row.source || row.source || row['来源'] || '国家卫健委',
  }));
}

export async function loadDepartmentBenchmarks(dataDir: string): Promise<DepartmentBenchmark[]> {
  const csvPath = path.join(dataDir, 'dept_benchmarks.csv');
  const xlsxPath = path.join(dataDir, 'dept_benchmarks.xlsx');
  let rows: Record<string, string>[];
  try {
    rows = await loadCSV<Record<string, string>>(csvPath);
  } catch {
    rows = await loadExcelSheet<Record<string, string>>(xlsxPath, 'dept_benchmarks');
  }
  return rows.map((row) => ({
    departmentType: row.department_type || row.departmentType || row['科室类型'] || '',
    avgCostPerCase: parseFloat(row.avg_cost_per_case || row['例均成本'] || row['avgCostPerCase'] || '0'),
    avgCostPerBed: parseFloat(row.avg_cost_per_bed || row['床均成本'] || row['avgCostPerBed'] || '0'),
    region: row.region || row.region || row['地区'] || '全国',
    year: parseInt(row.year || row.year || row['年份'] || '2024', 10),
  }));
}