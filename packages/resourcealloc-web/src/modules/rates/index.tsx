import React, { useState, useEffect } from 'react';
import { rateApi, errMsg } from '../../api';
import type { HourlyRateDTO } from '../../types';
import { fmt } from '../../utils';
import PageHeader from '../../components/PageHeader';
import { FormField } from '../../components/FormField';
import { Grid3 } from '../../components/GridLayout';
import { ErrorBanner } from '../../components/EmptyState';

const RatesPage: React.FC = () => {
  const [rates, setRates] = useState<HourlyRateDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [val, setVal] = useState('');
  const [lbl, setLbl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string|null>(null);

  const load = () => { setLoading(true); rateApi.list().then(r => setRates(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const create = async () => {
    const v = parseFloat(val); if (!v || v <= 0) return;
    setSaving(true); setError(null);
    try { await rateApi.create({ rateValue: v, rateLabel: lbl || undefined }); setVal(''); setLbl(''); setShow(false); load(); }
    catch (e) { setError(errMsg(e)); } finally { setSaving(false); }
  };

  const del = async (id: number) => { if (!confirm('Delete?')) return; await rateApi.remove(id); load(); };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Hourly Rates" subtitle={`${rates.length} active`}>
        <button className="btn btn-primary" onClick={() => setShow(!show)}>{show ? 'Cancel' : '+ New Rate'}</button>
      </PageHeader>
      <div className="content">
        <ErrorBanner msg={error} />
        {show && (
          <div className="form-card" style={{ marginBottom: 20 }}>
            <Grid3>
              <FormField label="Rate ($/hr)"><input className="form-input" type="number" min="1" step="0.01" value={val} onChange={e => setVal(e.target.value)} placeholder="130" /></FormField>
              <FormField label="Label"><input className="form-input" value={lbl} onChange={e => setLbl(e.target.value)} placeholder="e.g. Architect" /></FormField>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}><button className="btn btn-primary" disabled={saving} onClick={create}>{saving ? 'Adding...' : 'Add Rate'}</button></div>
            </Grid3>
          </div>
        )}
        <div className="table-wrap"><table className="dt">
          <thead><tr><th>Rate</th><th>Label</th><th>Monthly (100%)</th><th>Yearly (100%)</th><th className="text-center">Actions</th></tr></thead>
          <tbody>{rates.map(r => {
            const m = r.rateValue * 22 * 8;
            return (
              <tr key={r.id}>
                <td><span className="font-mono fw-600 text-success" style={{ fontSize: 16 }}>${r.rateValue}</span></td>
                <td className="text-secondary">{r.rateLabel || '—'}</td>
                <td className="font-mono">{fmt(m)}</td>
                <td className="font-mono fw-600">{fmt(m * 12)}</td>
                <td className="text-center"><button className="act del" onClick={() => r.id && del(r.id)}>✕</button></td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </div>
    </div>
  );
};

export default RatesPage;
