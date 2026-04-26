import { loadCSV } from './csvLoader';
import { MedicalCase } from '../models';
import * as path from 'path';

export async function loadCases(dataDir: string): Promise<MedicalCase[]> {
  const filePath = path.join(dataDir, 'cases.csv');
  const rows = await loadCSV<Record<string, string>>(filePath);
  return rows.map((row) => ({
    caseId: row.case_id || row.caseId || row.病案号,
    drgCode: row.drg_code || row.drgCode || row.DRG编码,
    drgName: row.drg_name || row.drgName || row.DRG名称,
    departmentId: row.department_id || row.departmentId || row.科室编号,
    admissionDate: row.admission_date || row.admissionDate || row.入院日期,
    dischargeDate: row.discharge_date || row.dischargeDate || row.出院日期,
    los: parseInt(row.los || row.LOS || row.住院天数 || '1', 10),
    costs: {
      labor: parseFloat(row.labor_cost || row.labor || row.人工成本 || '0'),
      material: parseFloat(row.material_cost || row.material || row.材料成本 || '0'),
      equipment: parseFloat(row.equipment_cost || row.equipment || row.设备成本 || '0'),
      overhead: parseFloat(row.overhead_cost || row.overhead || row.间接成本 || '0'),
    },
    revenue: parseFloat(row.revenue || row.revenue || row.收入 || '0'),
  }));
}