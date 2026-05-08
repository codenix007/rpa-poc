import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectApi, errMsg } from '../../../api';
import { PROJECT_STATUSES } from '../../../types';
import type { ProjectDTO } from '../../../types';
import { fmt, budgetStore } from '../../../utils';
import PageHeader from '../../../components/PageHeader';
import { FormField } from '../../../components/FormField';
import FormActions from '../../../components/FormActions';
import { Grid2, Grid3 } from '../../../components/GridLayout';
import { ErrorBanner } from '../../../components/EmptyState';

const empty: ProjectDTO = { projectName:'', projectCode:'', sltName:'', department:'', status:'ACTIVE', startDate:'', endDate:'', description:'' };

const ProjectFormPage: React.FC = () => {
  const nav = useNavigate();
  const { id } = useParams<{id:string}>();
  const isEdit = Boolean(id);
  const [form, setForm] = useState<ProjectDTO>(empty);
  const [budget, setBudget] = useState<string>('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string|null>(null);

  useEffect(() => {
    if (isEdit && id) {
      projectApi.get(+id).then(r => {
        setForm(r.data);
        const savedBudget = budgetStore.get(+id);
        setBudget(savedBudget > 0 ? String(savedBudget) : '');
      }).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (k: keyof ProjectDTO, v: string) => setForm(p => ({ ...p, [k]: v }));
  const valid = Boolean(form.projectName && form.projectCode && form.sltName);

  const submit = async () => {
    if (!valid) return; setSaving(true); setError(null);
    try {
      let savedProject: ProjectDTO;
      if (isEdit && id) {
        savedProject = (await projectApi.update(+id, form)).data;
      } else {
        savedProject = (await projectApi.create(form)).data;
      }
      // Save budget to localStorage
      const budgetValue = parseFloat(budget) || 0;
      if (savedProject.id && budgetValue > 0) {
        budgetStore.set(savedProject.id, budgetValue);
      } else if (savedProject.id && budgetValue === 0) {
        // Clear budget if set to 0
        const all = budgetStore.load();
        delete all[savedProject.id];
        budgetStore.save(all);
      }
      nav('/projects');
    }
    catch (e) { setError(errMsg(e)); } finally { setSaving(false); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  const budgetNum = parseFloat(budget) || 0;

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit Project' : 'New Project'} subtitle={isEdit ? form.projectName : 'Create a new project'} backTo="/projects" />
      <div className="content">
        <ErrorBanner msg={error} />
        <div className="form-card">
          <div className="sec-title-bar">Project information</div>
          <Grid2>
            <FormField label="Project Name" required><input className="form-input" value={form.projectName} onChange={e => set('projectName', e.target.value)} placeholder="e.g. Project Phoenix" /></FormField>
            <FormField label="Project Code" required><input className="form-input" value={form.projectCode} onChange={e => set('projectCode', e.target.value)} placeholder="e.g. PRJ-PHOENIX" /></FormField>
          </Grid2>
          <div className="sec-title-bar">Leadership & department</div>
          <Grid3>
            <FormField label="SLT / Lead" required><input className="form-input" value={form.sltName} onChange={e => set('sltName', e.target.value)} placeholder="e.g. Jane Smith" /></FormField>
            <FormField label="Department"><input className="form-input" value={form.department || ''} onChange={e => set('department', e.target.value)} placeholder="e.g. Engineering" /></FormField>
            <FormField label="Status">
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {PROJECT_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </FormField>
          </Grid3>
          <div className="sec-title-bar">Timeline</div>
          <Grid2>
            <FormField label="Start Date"><input className="form-input" type="date" value={form.startDate || ''} onChange={e => set('startDate', e.target.value)} /></FormField>
            <FormField label="End Date"><input className="form-input" type="date" value={form.endDate || ''} onChange={e => set('endDate', e.target.value)} /></FormField>
          </Grid2>

          <div className="sec-title-bar">Budget</div>
          <Grid2>
            <FormField label="Yearly Budget Allocation ($)">
              <input className="form-input" type="number" min="0" step="1000"
                value={budget} onChange={e => setBudget(e.target.value)}
                placeholder="e.g. 500000" />
            </FormField>
            <div className="budget-preview">
              <div className="ff-label">Preview</div>
              <div className="budget-preview-value">
                {budgetNum > 0 ? (
                  <>
                    <div className="budget-preview-amount">{fmt(budgetNum)}</div>
                    <div className="budget-preview-monthly">{fmt(budgetNum / 12)} / month</div>
                  </>
                ) : (
                  <div className="budget-preview-none">No budget set</div>
                )}
              </div>
            </div>
          </Grid2>

          <FormField label="Description"><input className="form-input" value={form.description || ''} onChange={e => set('description', e.target.value)} placeholder="Brief description" /></FormField>
          <FormActions onCancel={() => nav('/projects')} onSubmit={submit} label={isEdit ? 'Update' : 'Create Project'} disabled={!valid} saving={saving} />
        </div>
      </div>
    </div>
  );
};

export default ProjectFormPage;
