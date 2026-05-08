import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { resourceApi, errMsg } from '../../../api';
import type { ResourceDTO } from '../../../types';
import PageHeader from '../../../components/PageHeader';
import { FormField } from '../../../components/FormField';
import FormActions from '../../../components/FormActions';
import { Grid2 } from '../../../components/GridLayout';
import { ErrorBanner } from '../../../components/EmptyState';

const empty: ResourceDTO = { fullName:'', employeeId:'', email:'', roleTitle:'', department:'' };

const ResourceFormPage: React.FC = () => {
  const nav = useNavigate();
  const { id } = useParams<{id:string}>();
  const isEdit = Boolean(id);
  const [form, setForm] = useState<ResourceDTO>(empty);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string|null>(null);

  useEffect(() => {
    if (isEdit && id) resourceApi.get(+id).then(r => setForm(r.data)).finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = (k: keyof ResourceDTO, v: string) => setForm(p => ({ ...p, [k]: v }));
  const valid = Boolean(form.fullName && form.email && form.roleTitle);

  const submit = async () => {
    if (!valid) return; setSaving(true); setError(null);
    try { isEdit && id ? await resourceApi.update(+id, form) : await resourceApi.create(form); nav('/resources'); }
    catch (e) { setError(errMsg(e)); } finally { setSaving(false); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit Resource' : 'New Resource'} subtitle={isEdit ? form.fullName : 'Add a team member'} backTo="/resources" />
      <div className="content">
        <ErrorBanner msg={error} />
        <div className="form-card">
          <div className="sec-title-bar">Personal information</div>
          <FormField label="Full Name" required><input className="form-input" value={form.fullName} onChange={e => set('fullName', e.target.value)} placeholder="e.g. John Doe" /></FormField>
          <Grid2>
            <FormField label="Role Title" required><input className="form-input" value={form.roleTitle} onChange={e => set('roleTitle', e.target.value)} placeholder="e.g. Senior Developer" /></FormField>
            <FormField label="Email" required><input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="e.g. john@company.com" /></FormField>
          </Grid2>
          <Grid2>
            <FormField label="Employee ID"><input className="form-input" value={form.employeeId || ''} onChange={e => set('employeeId', e.target.value)} placeholder="e.g. EMP-006" /></FormField>
            <FormField label="Department"><input className="form-input" value={form.department || ''} onChange={e => set('department', e.target.value)} placeholder="e.g. Engineering" /></FormField>
          </Grid2>
          <FormActions onCancel={() => nav('/resources')} onSubmit={submit} label={isEdit ? 'Update' : 'Create Resource'} disabled={!valid} saving={saving} />
        </div>
      </div>
    </div>
  );
};

export default ResourceFormPage;
