import { loadCSV } from './csvLoader';
import { loadExcelSheet } from './excelLoader';
import { Department } from '../models';
import * as path from 'path';

export async function loadDepartments(dataDir: string): Promise<Department[]> {
  const filePath = path.join(dataDir, 'departments.csv');
  const rows = await loadCSV<Record<string, string>>(filePath);
  return rows.map((row) => ({
    id: row.department_id || row.id || row.科室编号,
    name: row.department_name || row.name || row.科室名称,
    type: (row.type || row.科室类型 || 'clinical') as Department['type'],
    staffCount: parseInt(row.staff_count || row.staffCount || row.职工人数 || '0', 10),
    bedCount: parseInt(row.bed_count || row.bedCount || row.床位数 || '0', 10),
    annualRevenue: parseFloat(row.annual_revenue || row.annualRevenue || row.年度收入 || '0'),
  }));
}

export async function loadDepartmentsFromExcel(dataDir: string): Promise<Department[]> {
  const filePath = path.join(dataDir, 'departments.xlsx');
  const rows = await loadExcelSheet<Record<string, string>>(filePath, 'departments');
  return rows.map((row) => ({
    id: row.department_id || row.id || row.科室编号,
    name: row.department_name || row.name || row.科室名称,
    type: (row.type || row.科室类型 || 'clinical') as Department['type'],
    staffCount: parseInt(row.staff_count || row.staffCount || row.职工人数 || '0', 10),
    bedCount: parseInt(row.bed_count || row.bedCount || row.床位数 || '0', 10),
    annualRevenue: parseFloat(row.annual_revenue || row.annualRevenue || row.年度收入 || '0'),
  }));
}