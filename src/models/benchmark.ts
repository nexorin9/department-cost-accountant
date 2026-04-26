export interface DRGBenchmark {
  drgCode: string;
  drgName: string;
  avgCost: number;
  avgLOS: number; // average length of stay
  region: string;
  year: number;
  source: string;
}

export interface DepartmentBenchmark {
  departmentType: string;
  avgCostPerCase: number;
  avgCostPerBed: number;
  region: string;
  year: number;
}

export interface BenchmarkMapping {
  localCode: string;
  benchmarkCode: string;
  mappingType: 'exact' | 'approximate' | 'manual';
}