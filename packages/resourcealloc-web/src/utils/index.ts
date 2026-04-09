import { WORKING_DAYS, HOURS_DAY } from '../types';

export const fmt = (v: number) =>
  new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v);

export const fmtShort = (v: number) =>
  v>=1e6?`$${(v/1e6).toFixed(1)}M`:v>=1e3?`$${(v/1e3).toFixed(1)}k`:`$${v.toFixed(0)}`;

export const monthlyCost = (frac: number, rate: number) => frac * WORKING_DAYS * HOURS_DAY * rate;

export const yearlyCost = (fracs: number[], rate: number) => fracs.reduce((s,f)=>s+monthlyCost(f,rate),0);

export const statusClr = (s?:string):string =>
  ({ACTIVE:'#34d399',PLANNING:'#f59e0b',ON_HOLD:'#f97316',COMPLETED:'#6366f1',ARCHIVED:'#6b7280'}[s||''])||'#8b8fa3';

export const capClr = (f:number) => f>1.001?'#ef4444':f>=0.8?'#f59e0b':f>0?'#6366f1':'#2a2d35';

export const budgetClr = (p:number) => p>100?'#ef4444':p>=80?'#f59e0b':p>=50?'#6366f1':'#34d399';

export const clamp = (v:number,lo:number,hi:number) => Math.min(hi,Math.max(lo,v));
