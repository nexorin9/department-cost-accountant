import * as fs from 'fs';
import * as path from 'path';
import csv from 'csv-parser';

export interface CSVLoaderOptions {
  headers?: string[];
  skipEmpty?: boolean;
}

export async function loadCSV<T>(
  filePath: string,
  options: CSVLoaderOptions = {}
): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const results: T[] = [];
    if (!fs.existsSync(filePath)) {
      reject(new Error(`CSV file not found: ${filePath}`));
      return;
    }
    fs.createReadStream(filePath)
      .pipe(csv(options))
      .on('data', (data) => results.push(data as T))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}