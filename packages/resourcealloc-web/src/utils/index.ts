import { WORKING_DAYS, HOURS_DAY } from '../types';

export const fmt = (v: number) =>
  new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v);

export const fmtShort = (v: number) =>
  v>=1e6?`$${(v/1e6).toFixed(1)}M`:v>=1e3?`$${(v/1e3).toFixed(1)}k`:`$${v.toFixed(0)}`;

export const monthlyCost = (frac: number, rate: number) => frac * WORKING_DAYS * HOURS_DAY * rate;

export const yearlyCost = (fracs: number[], rate: number) => fracs.reduce((s,f)=>s+monthlyCost(f,rate),0);

export const statusClr = (s?:string):string =>
  ({ACTIVE:'#059669',PLANNING:'#d97706',ON_HOLD:'#ea580c',COMPLETED:'#4f46e5',ARCHIVED:'#6b7280'}[s||''])||'#8d92a3';

export const capClr = (f:number) => f>1.001?'#dc2626':f>=0.8?'#d97706':f>0?'#4f46e5':'#d8dce6';

export const budgetClr = (p:number) => p>100?'#dc2626':p>=80?'#d97706':p>=50?'#4f46e5':'#059669';

export const clamp = (v:number,lo:number,hi:number) => Math.min(hi,Math.max(lo,v));

// ==================== Budget Storage (shared) ====================
const BUDGET_KEY = 'project_budgets';

export const budgetStore = {
  load: (): Record<number, number> => {
    try { return JSON.parse(localStorage.getItem(BUDGET_KEY) || '{}'); } catch { return {}; }
  },
  save: (budgets: Record<number, number>) => {
    localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
  },
  get: (projectId: number): number => {
    const all = budgetStore.load();
    return all[projectId] || 0;
  },
  set: (projectId: number, amount: number) => {
    const all = budgetStore.load();
    all[projectId] = amount;
    budgetStore.save(all);
  },
};
