export interface Department {
  id: string;
  name: string;
  type: 'clinical' | 'surgical' | 'medical' | 'admin' | 'logistics';
  staffCount: number;
  bedCount: number;
  annualRevenue: number;
}