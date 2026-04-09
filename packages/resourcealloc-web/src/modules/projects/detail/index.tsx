import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectApi, allocApi } from '../../../api';
import type { ProjectDTO, AllocationDTO } from '../../../types';
import { MONTHS } from '../../../types';
import { fmt, fmtShort, budgetClr, capClr } from '../../../utils';
import PageHeader from '../../../components/PageHeader';
import StatCard from '../../../components/StatCard';
import StatusBadge from '../../../components/StatusBadge';
import ProgressBar from '../../../components/ProgressBar';
import DataTable, { type Column } from '../../../components/DataTable';
import { ReadonlyField } from '../../../components/FormField';
import { Grid2, Grid3, Grid4 } from '../../../components/GridLayout';

const BUDGET_KEY = 'project_budgets';
const loadBudgets = (): Record<number, number> => { try { return JSON.parse(localStorage.getItem(BUDGET_KEY) || '{}'); } catch { return {}; } };
const saveBudgets = (b: Record<number, number>) => localStorage.setItem(BUDGET_KEY, JSON.stringify(b));

const resourceCols: Column<AllocationDTO>[] = [
  { key: 'name', header: 'Resource', render: a => <><div className="fw-600">{a.resourceName}</div><div className="fs-11 text-muted">{a.resourceRole}</div></> },
  { key: 'rate', header: 'Rate', render: a => <span className="font-mono text-success">${a.hourlyRateValue}/hr</span> },
  ...MONTHS.map((m, i) => ({
    key: m, header: m, align: 'center' as const, width: '52px',
    render: (a: AllocationDTO) => {
      const v = a.monthlyFractions?.[i] ?? 0;
      return <span className="font-mono fs-12" style={{ color: v === 0 ? 'var(--border-light)' : capClr(v) }}>{v > 0 ? v.toFixed(2) : '—'}</span>;
    },
  })),
  { key: 'cost', header: 'Yearly Cost', align: 'right', render: a => <span className="font-mono fw-600">{fmt(a.yearlyCost || 0)}</span> },
];

const ProjectDetailPage: React.FC = () => {
  const nav = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<ProjectDTO | null>(null);
  const [allocs, setAllocs] = useState<AllocationDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState(loadBudgets());
  const [editBudget, setEditBudget] = useState(false);
  const [budgetVal, setBudgetVal] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([projectApi.get(+id), allocApi.list({ projectId: +id })])
      .then(([p, a]) => { setProject(p.data); setAllocs(a.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const budget = budgets[+(id || 0)] || 0;
  const totalAllocated = useMemo(() => allocs.reduce((s, a) => s + (a.yearlyCost || 0), 0), [allocs]);
  const remaining = budget - totalAllocated;
  const utilPct = budget > 0 ? Math.round((totalAllocated / budget) * 1000) / 10 : 0;
  const isOver = remaining < 0;

  const monthlyCosts = useMemo(() => {
    const m = Array(12).fill(0);
    allocs.forEach(a => (a.monthlyCosts || []).forEach((c, i) => { m[i] += c; }));
    return m as number[];
  }, [allocs]);

  const startEditBudget = () => { setBudgetVal(String(budget)); setEditBudget(true); };
  const saveBudget = () => {
    const v = parseFloat(budgetVal) || 0;
    const next = { ...budgets, [+(id || 0)]: v };
    setBudgets(next); saveBudgets(next); setEditBudget(false);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!project) return <div className="loading">Project not found</div>;

  return (
    <div>
      <PageHeader title={project.projectName} subtitle={`${project.projectCode} · ${project.department || 'No dept'}`} backTo="/projects">
        <button className="btn btn-secondary btn-sm" onClick={() => nav(`/projects/${id}/edit`)}>Edit Project</button>
        <button className="btn btn-primary btn-sm" onClick={() => nav('/allocations/new')}>+ Add Resource</button>
      </PageHeader>

      {/* Project info bar */}
      <div className="content">
        <div className="detail-info-bar">
          <Grid4>
            <div><span className="ff-label">SLT / Lead</span><div className="fw-600">{project.sltName}</div></div>
            <div><span className="ff-label">Status</span><div><StatusBadge status={project.status} /></div></div>
            <div><span className="ff-label">Start</span><div className="font-mono fs-12">{project.startDate || '—'}</div></div>
            <div><span className="ff-label">End</span><div className="font-mono fs-12">{project.endDate || '—'}</div></div>
          </Grid4>
        </div>

        {/* Budget summary */}
        <div className="sec-head"><h2 className="sec-title">Budget & cost summary</h2></div>
        <div className="stats-row" style={{ padding: 0, marginBottom: 20 }}>
          <StatCard label="Total Budget" value={budget > 0 ? fmt(budget) : 'Not set'}
            color={budget > 0 ? 'var(--accent-light)' : 'var(--text-muted)'} onClick={startEditBudget} />
          <StatCard label="Allocated Cost" value={fmt(totalAllocated)} color="#f59e0b" />
          <StatCard label="Remaining" value={fmt(Math.abs(remaining))}
            color={isOver ? 'var(--danger)' : 'var(--success)'} />
          <StatCard label="Utilization" value={budget > 0 ? `${utilPct}%` : '—'}
            color={budgetClr(utilPct)} />
        </div>

        {/* Budget edit inline */}
        {editBudget && (
          <div className="inline-edit-row">
            <span className="ff-label" style={{ margin: 0 }}>Set project budget ($):</span>
            <input className="form-input" type="number" style={{ width: 180 }} value={budgetVal}
              onChange={e => setBudgetVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && saveBudget()} autoFocus />
            <button className="btn btn-primary btn-sm" onClick={saveBudget}>Save</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setEditBudget(false)}>Cancel</button>
          </div>
        )}

        {/* Progress bar */}
        {budget > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span className="fs-12 text-muted">{fmt(totalAllocated)} of {fmt(budget)} used</span>
              <span className="fs-12 font-mono" style={{ color: budgetClr(utilPct) }}>{utilPct}%</span>
            </div>
            <ProgressBar percent={utilPct} height={8} color={budgetClr(utilPct)} />
          </div>
        )}

        {/* Monthly cost breakdown */}
        <div className="sec-head"><h2 className="sec-title">Monthly cost breakdown</h2></div>
        <div className="monthly-cost-bar">
          {MONTHS.map((m, i) => (
            <div key={m} className="mcb-cell">
              <div className="fs-11 text-muted">{m}</div>
              <div className="font-mono fs-12 fw-600" style={{ color: monthlyCosts[i] > 0 ? 'var(--accent-light)' : 'var(--border-light)' }}>
                {monthlyCosts[i] > 0 ? fmtShort(monthlyCosts[i]) : '—'}
              </div>
            </div>
          ))}
        </div>

        {/* Resource allocations table */}
        <div className="sec-head" style={{ marginTop: 28 }}>
          <h2 className="sec-title">Resources on this project ({allocs.length})</h2>
        </div>
        <DataTable columns={resourceCols} data={allocs} keyFn={a => a.id!}
          onRowClick={a => nav(`/allocations/${a.id}/edit`)} emptyText="No resources allocated to this project"
          footer={allocs.length > 0 ? (
            <tr style={{ borderTop: '2px solid var(--border-light)' }}>
              <td className="fw-600">TOTAL</td>
              <td></td>
              {monthlyCosts.map((c, i) => (
                <td key={i} className="text-center font-mono fs-12 fw-600" style={{ color: c > 0 ? 'var(--accent-light)' : 'var(--border-light)' }}>
                  {c > 0 ? fmtShort(c) : '—'}
                </td>
              ))}
              <td className="text-right font-mono fw-600" style={{ fontSize: 14 }}>{fmt(totalAllocated)}</td>
            </tr>
          ) : undefined}
        />

        {/* Per-resource cost cards */}
        {allocs.length > 0 && (
          <>
            <div className="sec-head" style={{ marginTop: 28 }}><h2 className="sec-title">Individual resource cost breakdown</h2></div>
            <div className="resource-cost-grid">
              {allocs.map(a => {
                const pct = totalAllocated > 0 ? ((a.yearlyCost || 0) / totalAllocated) * 100 : 0;
                return (
                  <div key={a.id} className="res-cost-card" onClick={() => nav(`/allocations/${a.id}/edit`)}>
                    <div className="res-cost-head">
                      <div>
                        <div className="fw-600">{a.resourceName}</div>
                        <div className="fs-11 text-muted">{a.resourceRole} · ${a.hourlyRateValue}/hr</div>
                      </div>
                      <div className="font-mono fw-600" style={{ fontSize: 18, color: 'var(--accent-light)' }}>{fmt(a.yearlyCost || 0)}</div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="fs-11 text-muted">{Math.round(pct)}% of project cost</span>
                    </div>
                    <ProgressBar percent={pct} height={4} color="var(--accent)" />
                    <div className="res-cost-months">
                      {MONTHS.map((m, i) => (
                        <div key={m}>
                          <div className="fs-11 text-muted">{m}</div>
                          <div className="font-mono fs-11">{(a.monthlyFractions?.[i] ?? 0) > 0 ? fmtShort(a.monthlyCosts?.[i] || 0) : '—'}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProjectDetailPage;
