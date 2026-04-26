import * as fs from 'fs';
import * as path from 'path';

const DRGS = [
  { code: 'FR23', name: '冠状动脉支架植入术', dept: 'D01', baseCost: 25000, losRange: [5, 12] },
  { code: 'GB15', name: '胆囊切除术', dept: 'D10', baseCost: 11000, losRange: [4, 8] },
  { code: 'RE13', name: '剖宫产', dept: 'D05', baseCost: 9000, losRange: [5, 9] },
  { code: 'BR21', name: '脑出血手术治疗', dept: 'D03', baseCost: 32000, losRange: [8, 18] },
  { code: 'IJ11', name: '股骨骨折', dept: 'D04', baseCost: 16000, losRange: [7, 14] },
];

const depts = ['D01','D02','D03','D04','D05','D06','D07','D08','D10'];
const lines: string[] = ['case_id,drg_code,drg_name,department_id,admission_date,discharge_date,los,labor_cost,material_cost,equipment_cost,overhead_cost,revenue'];

let caseId = 10000;
for (let i = 0; i < 200; i++) {
  const drg = DRGS[Math.floor(Math.random() * DRGS.length)];
  const los = drg.losRange[0] + Math.floor(Math.random() * (drg.losRange[1] - drg.losRange[0]));
  const materialCost = drg.baseCost * (0.4 + Math.random() * 0.3);
  const laborCost = drg.baseCost * (0.15 + Math.random() * 0.1);
  const equipCost = drg.baseCost * (0.1 + Math.random() * 0.1);
  const overheadCost = drg.baseCost * (0.05 + Math.random() * 0.05);
  const totalCost = materialCost + laborCost + equipCost + overheadCost;
  const revenue = totalCost * (0.9 + Math.random() * 0.3);
  const admissionDate = `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
  const dischargeDate = `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
  lines.push(`${caseId++},${drg.code},${drg.name},${drg.dept},${admissionDate},${dischargeDate},${los},${Math.round(laborCost)},${Math.round(materialCost)},${Math.round(equipCost)},${Math.round(overheadCost)},${Math.round(revenue)}`);
}

// Add some cases from departments not in DRG list
for (let i = 0; i < 50; i++) {
  const dept = depts[Math.floor(Math.random() * depts.length)];
  const los = 3 + Math.floor(Math.random() * 15);
  const baseCost = 5000 + Math.random() * 15000;
  const materialCost = baseCost * 0.45;
  const laborCost = baseCost * 0.2;
  const equipCost = baseCost * 0.15;
  const overheadCost = baseCost * 0.2;
  const totalCost = materialCost + laborCost + equipCost + overheadCost;
  const revenue = totalCost * (0.85 + Math.random() * 0.35);
  const admissionDate = `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
  lines.push(`${caseId++},XX99,其他病种,${dept},${admissionDate},${admissionDate},${los},${Math.round(laborCost)},${Math.round(materialCost)},${Math.round(equipCost)},${Math.round(overheadCost)},${Math.round(revenue)}`);
}

fs.writeFileSync(path.join(__dirname, '../../data/cases.csv'), lines.join('\n'), 'utf-8');
console.log('Generated 250 sample cases');
