export interface MedicalCase {
  caseId: string;
  drgCode: string;
  drgName: string;
  departmentId: string;
  admissionDate: string;
  dischargeDate: string;
  los: number; // length of stay
  costs: {
    labor: number;
    material: number;
    equipment: number;
    overhead: number;
  };
  revenue: number;
}