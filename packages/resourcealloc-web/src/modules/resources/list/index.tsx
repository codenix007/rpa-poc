import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { resourceApi, allocApi } from '../../../api';
import type { ResourceDTO, AllocationDTO } from '../../../types';
import { MONTHS } from '../../../types';
import { fmt, fmtShort, capClr } from '../../../utils';
import PageHeader from '../../../components/PageHeader';
import ProgressBar from '../../../components/ProgressBar';

const ResourcesListPage: React.FC = () => {
  const nav = useNavigate();
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [allocs, setAllocs] = useState<AllocationDTO[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([resourceApi.list(), allocApi.list()])
      .then(([r, a]) => { setResources(r.data); setAllocs(a.data); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const del = async (id: number) => {
    if (!confirm('Deactivate this resource?')) return;
    await resourceApi.remove(id); load();
  };

  const toggle = (id: number) => setExpandedId(prev => prev === id ? null : id);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Resources" subtitle={`${resources.length} active resources`}>
        <button className="btn btn-primary" onClick={() => nav('/resources/new')}>+ New Resource</button>
      </PageHeader>
      <div className="content">
        {resources.length === 0 ? (
          <div className="empty-state">No resources yet</div>
        ) : (
          <div className="res-list">
            {resources.map(r => {
              const ra = allocs.filter(a => a.resourceId === r.id);
              const totalYearly = ra.reduce((s, a) => s + (a.yearlyCost || 0), 0);
              const isExpanded = expandedId === r.id;

              // Compute aggregate monthly allocation & cost across all projects
              const monthlyAlloc = Array(12).fill(0);
              const monthlyCost = Array(12).fill(0);
              ra.forEach(a => {
                (a.monthlyFractions || []).forEach((f, i) => { monthlyAlloc[i] += f; });
                (a.monthlyCosts || []).forEach((c, i) => { monthlyCost[i] += c; });
              });

              // Distinct hourly rates used
              const rates = [...new Set(ra.map(a => a.hourlyRateValue))].filter(Boolean).sort((a, b) => (a || 0) - (b || 0));

              return (
                <div key={r.id} className="res-card">
                  {/* Summary row */}
                  <div className="res-card-header" onClick={() => toggle(r.id!)}>
                    <div className="res-card-info">
                      <div className="res-card-name">{r.fullName}</div>
                      <div className="res-card-meta">
                        {r.roleTitle} · {r.department || 'No dept'} · {r.employeeId || 'No ID'} · {r.email}
                      </div>
                    </div>
                    <div className="res-card-stats">
                      <div className="res-stat">
                        <div className="res-stat-label">Projects</div>
                        <div className="res-stat-value">{ra.length}</div>
                      </div>
                      <div className="res-stat">
                        <div className="res-stat-label">Rate{rates.length > 1 ? 's' : ''}</div>
                        <div className="res-stat-value font-mono text-success">
                          {rates.length > 0 ? rates.map(r => `$${r}`).join(', ') : '—'}
                        </div>
                      </div>
                      <div className="res-stat">
                        <div className="res-stat-label">Yearly Cost</div>
                        <div className="res-stat-value font-mono fw-600">{fmt(totalYearly)}</div>
                      </div>
                      <div className="res-card-actions">
                        <button className="act edit" onClick={e => { e.stopPropagation(); nav(`/resources/${r.id}/edit`); }}>✎</button>
                        <button className="act del" onClick={e => { e.stopPropagation(); r.id && del(r.id); }}>✕</button>
                      </div>
                      <div className="res-card-expand">{isExpanded ? '▲' : '▼'}</div>
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="res-card-detail">
                      {/* Aggregate monthly allocation bar */}
                      <div className="res-detail-section">
                        <div className="res-detail-title">Monthly allocation (total across all projects)</div>
                        <div className="res-month-row">
                          {MONTHS.map((m, i) => {
                            const v = monthlyAlloc[i];
                            const clr = capClr(v);
                            return (
                              <div key={m} className="res-month-cell">
                                <div className="fs-11 text-muted">{m}</div>
                                <div className="font-mono fs-12 fw-600" style={{ color: v > 0 ? clr : 'var(--brd)' }}>
                                  {v > 0 ? `${(v * 100).toFixed(0)}%` : '—'}
                                </div>
                                <ProgressBar percent={v * 100} height={4} color={clr} />
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Aggregate monthly cost bar */}
                      <div className="res-detail-section">
                        <div className="res-detail-title">Monthly cost (total)</div>
                        <div className="res-month-row">
                          {MONTHS.map((m, i) => (
                            <div key={m} className="res-month-cell">
                              <div className="fs-11 text-muted">{m}</div>
                              <div className="font-mono fs-12" style={{ color: monthlyCost[i] > 0 ? 'var(--acc2)' : 'var(--brd)' }}>
                                {monthlyCost[i] > 0 ? fmtShort(monthlyCost[i]) : '—'}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Per-project breakdown table */}
                      {ra.length > 0 ? (
                        <div className="res-detail-section">
                          <div className="res-detail-title">Project breakdown</div>
                          <div className="table-wrap">
                            <table className="dt">
                              <thead>
                                <tr>
                                  <th>Project</th>
                                  <th>SLT</th>
                                  <th className="text-right">Rate</th>
                                  {MONTHS.map(m => <th key={m} className="text-center mw-48">{m}</th>)}
                                  <th className="text-right">Monthly Avg</th>
                                  <th className="text-right">Yearly Cost</th>
                                </tr>
                              </thead>
                              <tbody>
                                {ra.map(a => {
                                  const activeMonths = (a.monthlyFractions || []).filter(f => f > 0).length || 1;
                                  const monthlyAvg = (a.yearlyCost || 0) / activeMonths;
                                  return (
                                    <tr key={a.id} className="clickable-row" onClick={() => nav(`/allocations/${a.id}/edit`)}>
                                      <td>
                                        <span className="text-accent link" onClick={e => { e.stopPropagation(); nav(`/projects/${a.projectId}`); }}>
                                          {a.projectName}
                                        </span>
                                      </td>
                                      <td className="text-secondary">{a.sltName}</td>
                                      <td className="text-right font-mono text-success">${a.hourlyRateValue}/hr</td>
                                      {(a.monthlyFractions || []).map((f, i) => (
                                        <td key={i} className="text-center font-mono fs-11" style={{ color: f === 0 ? 'var(--brd)' : capClr(f) }}>
                                          {f > 0 ? f.toFixed(2) : '—'}
                                        </td>
                                      ))}
                                      <td className="text-right font-mono text-secondary">{fmt(monthlyAvg)}</td>
                                      <td className="text-right font-mono fw-600">{fmt(a.yearlyCost || 0)}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                              <tfoot>
                                <tr style={{ borderTop: '2px solid var(--brd)' }}>
                                  <td className="fw-600">TOTAL</td>
                                  <td></td>
                                  <td></td>
                                  {monthlyAlloc.map((v, i) => (
                                    <td key={i} className="text-center font-mono fs-11 fw-600" style={{ color: v > 0 ? capClr(v) : 'var(--brd)' }}>
                                      {v > 0 ? `${(v * 100).toFixed(0)}%` : '—'}
                                    </td>
                                  ))}
                                  <td></td>
                                  <td className="text-right font-mono fw-600">{fmt(totalYearly)}</td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </div>
                      ) : (
                        <div className="res-detail-section">
                          <div className="text-muted" style={{ padding: 16 }}>
                            No project allocations for this resource.
                            <button className="btn btn-primary btn-sm" style={{ marginLeft: 12 }} onClick={() => nav('/allocations/new')}>
                              + Add Allocation
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourcesListPage;
