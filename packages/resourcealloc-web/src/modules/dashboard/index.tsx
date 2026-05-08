import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi, resourceApi, allocApi } from '../../api';
import type { ProjectDTO, ResourceDTO, AllocationDTO } from '../../types';
import { fmt } from '../../utils';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import DataTable, { type Column } from '../../components/DataTable';

const cols: Column<AllocationDTO>[] = [
  { key:'res', header:'Resource', render: a => <><div className="fw-600">{a.resourceName}</div><div className="fs-11 text-muted">{a.resourceRole}</div></> },
  { key:'proj', header:'Project', render: a => <span className="text-accent">{a.projectName}</span> },
  { key:'slt', header:'SLT', render: a => <span className="text-secondary">{a.sltName}</span> },
  { key:'rate', header:'Rate', render: a => <span className="font-mono text-success">${a.hourlyRateValue}</span> },
  { key:'cost', header:'Yearly Cost', align:'right', render: a => <span className="font-mono fw-600">{fmt(a.yearlyCost||0)}</span> },
];

const DashboardPage: React.FC = () => {
  const nav = useNavigate();
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [allocs, setAllocs] = useState<AllocationDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([projectApi.list(), resourceApi.list(), allocApi.list()])
      .then(([p,r,a]) => { setProjects(p.data); setResources(r.data); setAllocs(a.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const totalCost = useMemo(() => allocs.reduce((s,a) => s+(a.yearlyCost||0), 0), [allocs]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Resource allocation overview" />
      <div className="stats-row">
        <StatCard label="Allocations" value={allocs.length} color="var(--accent-light)" onClick={()=>nav('/allocations')} />
        <StatCard label="Active Projects" value={projects.filter(p=>p.status==='ACTIVE').length} color="var(--success)" onClick={()=>nav('/projects')} />
        <StatCard label="Resources" value={resources.length} color="var(--warn)" onClick={()=>nav('/resources')} />
        <StatCard label="Total Cost" value={fmt(totalCost)} color="var(--accent)" onClick={()=>nav('/funding')} />
      </div>
      <div className="content">
        <div className="sec-head">
          <h2 className="sec-title">Recent allocations</h2>
          <button className="btn btn-primary btn-sm" onClick={()=>nav('/allocations/new')}>+ New Allocation</button>
        </div>
        <DataTable columns={cols} data={allocs.slice(0,10)} keyFn={a=>a.id!} onRowClick={a=>nav(`/allocations/${a.id}/edit`)} emptyText="No allocations yet" />
      </div>
    </div>
  );
};

export default DashboardPage;
