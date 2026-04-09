import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi, allocApi } from '../../api';
import type { ProjectDTO, AllocationDTO, ProjectFunding } from '../../types';
import { fmt, budgetClr } from '../../utils';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import ProgressBar from '../../components/ProgressBar';

const BKEY = 'project_budgets';
const loadB = (): Record<number,number> => { try { return JSON.parse(localStorage.getItem(BKEY)||'{}'); } catch { return {}; } };
const saveB = (b: Record<number,number>) => localStorage.setItem(BKEY, JSON.stringify(b));

const FundingPage: React.FC = () => {
  const nav = useNavigate();
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [allocs, setAllocs] = useState<AllocationDTO[]>([]);
  const [budgets, setBudgets] = useState(loadB());
  const [editId, setEditId] = useState<number|null>(null);
  const [editVal, setEditVal] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([projectApi.list(), allocApi.list()])
      .then(([p,a]) => { setProjects(p.data); setAllocs(a.data); })
      .finally(() => setLoading(false));
  }, []);

  const fundings: ProjectFunding[] = useMemo(() => projects.map(p => {
    const pa = allocs.filter(a => a.projectId === p.id);
    const cost = pa.reduce((s,a) => s+(a.yearlyCost||0), 0);
    const bud = budgets[p.id!]||0;
    return { projectId:p.id!, projectName:p.projectName, sltName:p.sltName, department:p.department||'—',
      totalBudget:bud, allocatedCost:cost, remainingBalance:bud-cost, utilizationPercent:bud>0?Math.round(cost/bud*1000)/10:0, allocations:pa };
  }), [projects, allocs, budgets]);

  const totals = useMemo(() => ({
    bud: fundings.reduce((s,f)=>s+f.totalBudget,0),
    alloc: fundings.reduce((s,f)=>s+f.allocatedCost,0),
    rem: fundings.reduce((s,f)=>s+f.remainingBalance,0),
    over: fundings.filter(f=>f.remainingBalance<0).length,
  }), [fundings]);

  const startEdit = (id:number) => { setEditId(id); setEditVal(String(budgets[id]||0)); };
  const saveEdit = (id:number) => { const n={...budgets,[id]:parseFloat(editVal)||0}; setBudgets(n); saveB(n); setEditId(null); };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Project Funding" subtitle="Budget vs allocation across all projects" />
      <div className="stats-row">
        <StatCard label="Total Budget" value={fmt(totals.bud)} color="var(--accent-light)" />
        <StatCard label="Total Allocated" value={fmt(totals.alloc)} color="#f59e0b" />
        <StatCard label="Remaining" value={fmt(totals.rem)} color={totals.rem>=0?'var(--success)':'var(--danger)'} />
        <StatCard label="Over Budget" value={totals.over} color={totals.over>0?'var(--danger)':'var(--success)'} />
      </div>
      <div className="content">
        {/* Summary table */}
        <div className="table-wrap"><table className="dt">
          <thead><tr><th>Project</th><th>SLT</th><th className="text-right">Budget</th><th className="text-right">Allocated</th><th className="text-right">Remaining</th><th className="text-right">Util.</th><th>Status</th><th></th></tr></thead>
          <tbody>{fundings.map(f => {
            const over = f.remainingBalance < 0;
            return (
              <tr key={f.projectId}>
                <td><span className="text-accent fw-600 link" onClick={()=>nav(`/projects/${f.projectId}`)}>{f.projectName}</span></td>
                <td className="text-secondary">{f.sltName}</td>
                <td className="text-right">
                  {editId===f.projectId ? (
                    <span style={{display:'flex',gap:4,justifyContent:'flex-end'}}>
                      <input className="form-input" type="number" style={{width:110,padding:'4px 8px',fontSize:13}} value={editVal}
                        onChange={e=>setEditVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveEdit(f.projectId)} autoFocus />
                      <button className="btn btn-primary btn-sm" style={{padding:'4px 8px'}} onClick={()=>saveEdit(f.projectId)}>✓</button>
                    </span>
                  ) : (
                    <span className="font-mono link" onClick={()=>startEdit(f.projectId)}>{f.totalBudget>0?fmt(f.totalBudget):'Set'} ✎</span>
                  )}
                </td>
                <td className="text-right font-mono" style={{color:'var(--warn)'}}>{fmt(f.allocatedCost)}</td>
                <td className="text-right font-mono fw-600" style={{color:over?'var(--danger)':'var(--success)'}}>
                  {over?`-${fmt(Math.abs(f.remainingBalance))}`:fmt(f.remainingBalance)}
                </td>
                <td className="text-right font-mono">{f.totalBudget>0?`${f.utilizationPercent}%`:'—'}</td>
                <td>
                  <span className="badge" style={{
                    background:over?'rgba(220,38,38,0.1)':f.utilizationPercent>=80?'rgba(217,119,6,0.1)':'rgba(5,150,105,0.1)',
                    color:over?'#ef4444':f.utilizationPercent>=80?'#f59e0b':'#34d399'
                  }}>{over?'Over Budget':f.utilizationPercent>=80?'At Risk':f.totalBudget>0?'On Track':'No Budget'}</span>
                </td>
                <td><button className="btn btn-secondary btn-sm" onClick={()=>nav(`/projects/${f.projectId}`)}>View</button></td>
              </tr>
            );
          })}</tbody>
          <tfoot><tr style={{borderTop:'2px solid var(--border-light)'}}>
            <td className="fw-600">TOTAL</td><td></td>
            <td className="text-right font-mono fw-600">{fmt(totals.bud)}</td>
            <td className="text-right font-mono fw-600" style={{color:'var(--warn)'}}>{fmt(totals.alloc)}</td>
            <td className="text-right font-mono fw-600" style={{color:totals.rem>=0?'var(--success)':'var(--danger)'}}>{fmt(totals.rem)}</td>
            <td className="text-right font-mono fw-600">{totals.bud>0?`${Math.round(totals.alloc/totals.bud*100)}%`:'—'}</td>
            <td></td><td></td>
          </tr></tfoot>
        </table></div>
      </div>
    </div>
  );
};

export default FundingPage;
