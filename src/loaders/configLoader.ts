import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { ActivityCostCenter, CostDriver } from '../models';

export interface CostConfig {
  indirectCostPool: number;
  costCenters: ActivityCostCenter[];
  overheadAllocationRules: Record<string, string>;
}

export function loadCostConfig(configDir: string): CostConfig {
  const filePath = path.join(configDir, 'cost_config.yaml');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Cost config not found: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  const config = yaml.load(raw) as CostConfig;

  // Validate required fields
  if (typeof config.indirectCostPool !== 'number') {
    throw new Error('cost_config.yaml must contain indirectCostPool as a number');
  }
  if (!Array.isArray(config.costCenters)) {
    throw new Error('cost_config.yaml must contain costCenters array');
  }

  // Set defaults
  if (!config.overheadAllocationRules) {
    config.overheadAllocationRules = {};
  }

  return config;
}

export function loadBenchmarkMapping(configDir: string): Record<string, string> {
  const filePath = path.join(configDir, 'benchmark_mapping.yaml');
  if (!fs.existsSync(filePath)) {
    return {};
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  return yaml.load(raw) as Record<string, string>;
}