import { WORKING_DAYS_PER_MONTH, HOURS_PER_DAY } from '../types';

export function computeMonthlyCost(fraction: number, hourlyRate: number): number {
  return fraction * WORKING_DAYS_PER_MONTH * HOURS_PER_DAY * hourlyRate;
}

export function computeYearlyCost(fractions: number[], hourlyRate: number): number {
  return fractions.reduce((sum, f) => sum + computeMonthlyCost(f, hourlyRate), 0);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrencyShort(value: number): string {
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`;
  return `$${value.toFixed(0)}`;
}

export function statusColor(status?: string): string {
  switch (status) {
    case 'ACTIVE': return '#34d399';
    case 'PLANNING': return '#f59e0b';
    case 'ON_HOLD': return '#f97316';
    case 'COMPLETED': return '#6366f1';
    case 'ARCHIVED': return '#6b7280';
    default: return '#8b8fa3';
  }
}

export function capacityColor(fraction: number): string {
  if (fraction > 1.001) return '#ef4444';
  if (fraction >= 0.8) return '#f59e0b';
  if (fraction > 0) return '#6366f1';
  return '#2a2d35';
}
