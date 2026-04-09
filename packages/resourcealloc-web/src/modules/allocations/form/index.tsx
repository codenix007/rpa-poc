import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { allocApi, projectApi, resourceApi, rateApi, errMsg } from '../../../api';
import type { ProjectDTO, ResourceDTO, HourlyRateDTO, AllocationDTO } from '../../../types';
import PageHeader from '../../../components/PageHeader';
import { FormField, ReadonlyField } from '../../../components/FormField';
import FormActions from '../../../components/FormActions';
import { Grid2, Grid3 } from '../../../components/GridLayout';
import MonthGrid from '../../../components/MonthGrid';
import CostPreview from '../../../components/CostPreview';
import { ErrorBanner } from '../../../components/EmptyState';

const AllocationFormPage: React.FC = () => {
  const nav = useNavigate();
  const { id } = useParams<{id:string}>();
  const isEdit = Boolean(id);

  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [rates, setRates] = useState<HourlyRateDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string|null>(null);

  const [resId, setResId] = useState(0);
  const [projId, setProjId] = useState(0);
  const [rateId, setRateId] = useState(0);
  const [year, setYear] = useState(2026);
  const [notes, setNotes] = useState('');
  const [fracs, setFracs] = useState<number[]>(Array(12).fill(0));

  useEffect(() => {
    (async () => {
      const [p,r,hr] = await Promise.all([projectApi.list(), resourceApi.list(), rateApi.list()]);
      setProjects(p.data); setResources(r.data); setRates(hr.data);
      if (isEdit && id) {
        const a = (await allocApi.get(+id)).data;
        setResId(a.resourceId); setProjId(a.projectId); setRateId(a.hourlyRateId);
        setYear(a.allocationYear); setNotes(a.notes||''); setFracs(a.monthlyFractions.map(Number));
      }
      setLoading(false);
    })().catch(()=>setLoading(false));
  }, [id, isEdit]);

  const proj = useMemo(() => projects.find(p=>p.id===projId), [projects, projId]);
  const rate = useMemo(() => rates.find(r=>r.id===rateId), [rates, rateId]);
  const valid = resId>0 && projId>0 && rateId>0;

  const setMonth = (i:number, v:number) => setFracs(p=>{const n=[...p];n[i]=v;return n;});

  const submit = async () => {
    if (!valid) return; setSaving(true); setError(null);
    try {
      const dto: AllocationDTO = {resourceId:resId,projectId:projId,hourlyRateId:rateId,allocationYear:year,notes,monthlyFractions:fracs};
      isEdit&&id ? await allocApi.update(+id,dto) : await allocApi.create(dto);
      nav('/allocations');
    } catch(e){setError(errMsg(e));} finally{setSaving(false);}
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title={isEdit?'Edit Allocation':'New Allocation'} subtitle={isEdit?`#${id}`:'Assign resource to project'} backTo="/allocations"/>
      <div className="content">
        <ErrorBanner msg={error}/>
        <div className="form-card wide">

          <div className="sec-title-bar">Assignment</div>
          <Grid2>
            <FormField label="Resource" required>
              <select className="form-select" value={resId} onChange={e=>setResId(+e.target.value)}>
                <option value={0}>Select resource...</option>
                {resources.map(r=><option key={r.id} value={r.id}>{r.fullName} — {r.roleTitle}</option>)}
              </select>
            </FormField>
            <FormField label="Project" required>
              <select className="form-select" value={projId} onChange={e=>setProjId(+e.target.value)}>
                <option value={0}>Select project...</option>
                {projects.map(p=><option key={p.id} value={p.id}>{p.projectName}</option>)}
              </select>
            </FormField>
          </Grid2>

          {proj && (<>
            <div className="sec-title-bar">Project details (read-only)</div>
            <Grid3>
              <ReadonlyField label="SLT" value={proj.sltName}/>
              <ReadonlyField label="Department" value={proj.department||'—'}/>
              <ReadonlyField label="Status" value={proj.status||'—'}/>
            </Grid3>
            <Grid2>
              <ReadonlyField label="Start" value={proj.startDate||'—'}/>
              <ReadonlyField label="End" value={proj.endDate||'—'}/>
            </Grid2>
          </>)}

          <div className="sec-title-bar">Rate & year</div>
          <Grid3>
            <FormField label="Hourly Rate" required>
              <select className="form-select" value={rateId} onChange={e=>setRateId(+e.target.value)}>
                <option value={0}>Select...</option>
                {rates.map(r=><option key={r.id} value={r.id}>${r.rateValue}/hr {r.rateLabel?`(${r.rateLabel})`:''}</option>)}
              </select>
            </FormField>
            <FormField label="Year"><input className="form-input" type="number" value={year} onChange={e=>setYear(+e.target.value)}/></FormField>
            <FormField label="Notes"><input className="form-input" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Optional"/></FormField>
          </Grid3>

          <div className="sec-title-bar">Monthly allocation (0–1)</div>
          <p className="text-muted fs-12" style={{marginBottom:12}}>Total across all projects per resource must not exceed 1.0.</p>
          <MonthGrid values={fracs} onChange={setMonth}/>

          {rate && <CostPreview fractions={fracs} hourlyRate={rate.rateValue}/>}

          <FormActions onCancel={()=>nav('/allocations')} onSubmit={submit} label={isEdit?'Update':'Create Allocation'} disabled={!valid} saving={saving}/>
        </div>
      </div>
    </div>
  );
};

export default AllocationFormPage;
