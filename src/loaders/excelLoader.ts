import * as fs from 'fs';
import * as path from 'path';

export interface ExcelSheet {
  name: string;
  data: Record<string, string>[];
}

export async function loadExcel(filePath: string): Promise<ExcelSheet[]> {
  const XLSX = require('xlsx');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found: ${filePath}`);
  }
  const workbook = XLSX.readFile(filePath);
  const sheets: ExcelSheet[] = [];
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as Record<string, string>[];
    sheets.push({ name: sheetName, data });
  }
  return sheets;
}

export async function loadExcelSheet<T = Record<string, string>>(
  filePath: string,
  sheetName?: string
): Promise<T[]> {
  const sheets = await loadExcel(filePath);
  if (sheetName) {
    const found = sheets.find((s) => s.name === sheetName);
    if (!found) throw new Error(`Sheet ${sheetName} not found in ${filePath}`);
    return found.data as T[];
  }
  if (sheets.length === 0) throw new Error(`No sheets found in ${filePath}`);
  return sheets[0].data as T[];
}