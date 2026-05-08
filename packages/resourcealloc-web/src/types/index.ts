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

export interface ProjectFunding {
  projectId: number;
  projectName: string;
  sltName: string;
  department: string;
  totalBudget: number;
  allocatedCost: number;
  remainingBalance: number;
  utilizationPercent: number;
  allocations: AllocationDTO[];
}

export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] as const;
export const PROJECT_STATUSES = ['ACTIVE','PLANNING','ON_HOLD','COMPLETED','ARCHIVED'] as const;
export const WORKING_DAYS = 22;
export const HOURS_DAY = 8;
