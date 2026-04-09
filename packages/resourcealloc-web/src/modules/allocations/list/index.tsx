import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { allocApi, projectApi, resourceApi } from '../../../api';
import type { AllocationDTO, ProjectDTO, ResourceDTO } from '../../../types';
import { MONTHS } from '../../../types';
import { fmt, capClr } from '../../../utils';
import PageHeader from '../../../components/PageHeader';

const AllocationsListPage: React.FC = () => {
  const nav = useNavigate();
  const [allocs, setAllocs] = useState<AllocationDTO[]>([]);
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [fRes, setFRes] = useState(0);
  const [fProj, setFProj] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = () => { setLoading(true);
    Promise.all([allocApi.list(), projectApi.list(), resourceApi.list()])
      .then(([a,p,r])=>{setAllocs(a.data);setProjects(p.data);setResources(r.data);}).finally(()=>setLoading(false));
  };
  useEffect(load,[]);

  const filtered = useMemo(() => allocs.filter(a =>
    (!fRes||a.resourceId===fRes)&&(!fProj||a.projectId===fProj)), [allocs,fRes,fProj]);

  const del = async (id:number) => { if(!confirm('Delete?')) return; await allocApi.remove(id); load(); };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Allocations" subtitle={`${allocs.length} total`}>
        <button className="btn btn-primary" onClick={()=>nav('/allocations/new')}>+ New Allocation</button>
      </PageHeader>
      <div className="content">
        <div className="filter-row">
          <select className="form-select fw-220" value={fRes} onChange={e=>setFRes(+e.target.value)}>
            <option value={0}>All Resources</option>
            {resources.map(r=><option key={r.id} value={r.id}>{r.fullName}</option>)}
          </select>
          <select className="form-select fw-220" value={fProj} onChange={e=>setFProj(+e.target.value)}>
            <option value={0}>All Projects</option>
            {projects.map(p=><option key={p.id} value={p.id}>{p.projectName}</option>)}
          </select>
        </div>
        <div className="table-wrap"><table className="dt">
          <thead><tr>
            <th>Resource</th><th>Project</th><th>SLT</th><th>Rate</th>
            {MONTHS.map(m=><th key={m} className="text-center mw-48">{m}</th>)}
            <th className="text-right">Yearly</th><th className="text-center">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.length===0?<tr><td colSpan={18} className="empty-state">No allocations</td></tr>:
            filtered.map(a=>(
              <tr key={a.id}>
                <td><div className="fw-600">{a.resourceName}</div><div className="fs-11 text-muted">{a.resourceRole}</div></td>
                <td><span className="text-accent link" onClick={()=>nav(`/projects/${a.projectId}`)}>{a.projectName}</span></td>
                <td className="text-secondary">{a.sltName}</td>
                <td className="font-mono text-success">${a.hourlyRateValue}</td>
                {(a.monthlyFractions||[]).map((v,i)=>(
                  <td key={i} className="text-center font-mono fs-12" style={{color:v===0?'var(--border-light)':capClr(v)}}>{v>0?v.toFixed(2):'—'}</td>
                ))}
                <td className="text-right font-mono fw-600">{fmt(a.yearlyCost||0)}</td>
                <td className="text-center">
                  <button className="act edit" onClick={()=>nav(`/allocations/${a.id}/edit`)}>✎</button>
                  <button className="act del" onClick={()=>a.id&&del(a.id)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    </div>
  );
};

export default AllocationsListPage;
