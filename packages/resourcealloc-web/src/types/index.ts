// ======================== TYPES ========================

export interface ProjectDTO {
  id?: number;
  projectName: string;
  projectCode: string;
  sltName: string;
  department?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResourceDTO {
  id?: number;
  fullName: string;
  employeeId?: string;
  email: string;
  roleTitle: string;
  department?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HourlyRateDTO {
  id?: number;
  rateValue: number;
  rateLabel?: string;
  isActive?: boolean;
}

export interface AllocationDTO {
  id?: number;
  resourceId: number;
  projectId: number;
  hourlyRateId: number;
  allocationYear: number;
  notes?: string;
  isActive?: boolean;
  monthlyFractions: number[];
  // Read-only populated from backend
  resourceName?: string;
  resourceRole?: string;
  projectName?: string;
  sltName?: string;
  projectDepartment?: string;
  projectStatus?: string;
  hourlyRateValue?: number;
  monthlyCosts?: number[];
  yearlyCost?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CapacityDTO {
  resourceId: number;
  resourceName: string;
  roleTitle: string;
  allocationYear: number;
  monthlyTotals: number[];
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}

export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] as const;

export const PROJECT_STATUSES = ['ACTIVE', 'PLANNING', 'ON_HOLD', 'COMPLETED', 'ARCHIVED'] as const;

export const WORKING_DAYS_PER_MONTH = 22;
export const HOURS_PER_DAY = 8;
