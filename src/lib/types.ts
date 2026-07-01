export type RABType = 'non-retail' | 'retail';

export type RABCategory = 'A' | 'B' | 'C' | 'D';

export interface RABItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
  category: RABCategory;
  notes?: string;
}

export interface RABTemplate {
  id: string;
  name: string;
  type: RABType;
  description: string;
  items: RABItem[];
}

export interface ValidationStatus {
  id: number;
  name: string;
  status: 'valid' | 'invalid' | 'info' | 'pending';
  message: string;
  category?: string;
}

export interface CategoryBudgetInfo {
  code: RABCategory;
  name: string;
  minPercent: number;
  maxPercent: number;
  minNominal: number;
  maxNominal: number;
  currentNominal: number;
  currentPercent: number;
}
