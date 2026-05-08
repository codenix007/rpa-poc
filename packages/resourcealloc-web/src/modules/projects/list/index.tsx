import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi, allocApi } from '../../../api';
import type { ProjectDTO, AllocationDTO } from '../../../types';
import { fmt, budgetStore } from '../../../utils';
import PageHeader from '../../../components/PageHeader';
import StatusBadge from '../../../components/StatusBadge';

const ProjectsListPage: React.FC = () => {
  const nav = useNavigate();
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [allocs, setAllocs] = useState<AllocationDTO[]>([]);
  const [budgets, setBudgets] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);

  const load = () => { setLoading(true);
    Promise.all([projectApi.list(), allocApi.list()])
      .then(([p, a]) => { setProjects(p.data); setAllocs(a.data); setBudgets(budgetStore.load()); })
      .catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const del = async (id: number) => {
    if (!confirm('Delete project?')) return;
    try { await projectApi.remove(id); load(); } catch { alert('Cannot delete — has allocations'); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Projects" subtitle={`${projects.length} projects`}>
        <button className="btn btn-primary" onClick={() => nav('/projects/new')}>+ New Project</button>
      </PageHeader>
      <div className="content">
        <div className="table-wrap"><table className="dt">
          <thead><tr>
            <th>Name</th><th>Code</th><th>SLT</th><th>Dept</th><th>Status</th>
            <th className="text-right">Budget</th><th>Start</th><th>End</th>
            <th className="text-center">Allocs</th><th className="text-center">Actions</th>
          </tr></thead>
          <tbody>
            {projects.length === 0 ? <tr><td colSpan={10} className="empty-state">No projects</td></tr> :
            projects.map(p => {
              const bud = budgets[p.id!] || 0;
              return (
                <tr key={p.id}>
                  <td><span className="text-accent fw-600 link" onClick={() => nav(`/projects/${p.id}`)}>{p.projectName}</span></td>
                  <td className="font-mono fs-12 text-secondary">{p.projectCode}</td>
                  <td>{p.sltName}</td>
                  <td className="text-secondary">{p.department}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className="text-right font-mono">{bud > 0 ? fmt(bud) : <span className="text-muted">—</span>}</td>
                  <td className="font-mono fs-12">{p.startDate || '—'}</td>
                  <td className="font-mono fs-12">{p.endDate || '—'}</td>
                  <td className="text-center">{allocs.filter(a => a.projectId === p.id).length}</td>
                  <td className="text-center">
                    <button className="act edit" onClick={() => nav(`/projects/${p.id}/edit`)}>✎</button>
                    <button className="act del" onClick={() => p.id && del(p.id)}>✕</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </div>
    </div>
  );
};

export default ProjectsListPage;
