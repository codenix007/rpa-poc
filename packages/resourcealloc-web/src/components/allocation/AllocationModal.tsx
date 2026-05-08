import React, { useState, useMemo, useEffect } from 'react';
import Modal from '../common/Modal';
import type { AllocationDTO, ProjectDTO, ResourceDTO, HourlyRateDTO } from '../../types';
import { MONTHS, WORKING_DAYS_PER_MONTH, HOURS_PER_DAY } from '../../types';
import { formatCurrencyShort, formatCurrency } from '../../utils/helpers';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (allocation: AllocationDTO) => void;
  initial?: AllocationDTO | null;
  projects: ProjectDTO[];
  resources: ResourceDTO[];
  rates: HourlyRateDTO[];
}

const defaultFractions = () => Array(12).fill(0) as number[];

const AllocationModal: React.FC<Props> = ({
  isOpen, onClose, onSave, initial, projects, resources, rates
}) => {
  const [resourceId, setResourceId] = useState<number>(0);
  const [projectId, setProjectId] = useState<number>(0);
  const [hourlyRateId, setHourlyRateId] = useState<number>(0);
  const [allocationYear, setAllocationYear] = useState<number>(2026);
  const [notes, setNotes] = useState('');
  const [fractions, setFractions] = useState<number[]>(defaultFractions());

  useEffect(() => {
    if (initial) {
      setResourceId(initial.resourceId);
      setProjectId(initial.projectId);
      setHourlyRateId(initial.hourlyRateId);
      setAllocationYear(initial.allocationYear);
      setNotes(initial.notes || '');
      setFractions(initial.monthlyFractions.map(Number));
    } else {
      setResourceId(0);
      setProjectId(0);
      setHourlyRateId(0);
      setAllocationYear(2026);
      setNotes('');
      setFractions(defaultFractions());
    }
  }, [initial, isOpen]);

  const selectedProject = useMemo(() =>
    projects.find((p) => p.id === projectId), [projects, projectId]);

  const selectedRate = useMemo(() =>
    rates.find((r) => r.id === hourlyRateId), [rates, hourlyRateId]);

  const monthlyCosts = useMemo(() => {
    if (!selectedRate) return defaultFractions();
    return fractions.map((f) => f * WORKING_DAYS_PER_MONTH * HOURS_PER_DAY * selectedRate.rateValue);
  }, [fractions, selectedRate]);

  const yearlyCost = useMemo(() =>
    monthlyCosts.reduce((s, v) => s + v, 0), [monthlyCosts]);

  const setMonth = (idx: number, val: string) => {
    const v = Math.min(1, Math.max(0, parseFloat(val) || 0));
    setFractions((prev) => {
      const next = [...prev];
      next[idx] = Math.round(v * 100) / 100;
      return next;
    });
  };

  const isValid = resourceId > 0 && projectId > 0 && hourlyRateId > 0;

  const handleSubmit = () => {
    if (!isValid) return;
    onSave({
      id: initial?.id,
      resourceId,
      projectId,
      hourlyRateId,
      allocationYear,
      notes,
      monthlyFractions: fractions,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}
      title={initial ? 'Edit Allocation' : 'New Allocation'}>

      {/* Resource + Project selection */}
      <div className="grid-2">
        <div>
          <label className="form-label">Resource *</label>
          <select className="form-select" value={resourceId}
            onChange={(e) => setResourceId(Number(e.target.value))}>
            <option value={0}>Select resource...</option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>{r.fullName} — {r.roleTitle}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Project *</label>
          <select className="form-select" value={projectId}
            onChange={(e) => setProjectId(Number(e.target.value))}>
            <option value={0}>Select project...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.projectName}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Read-only project details */}
      <div className="grid-2" style={{ marginTop: 14 }}>
        <div>
          <label className="form-label">SLT (Auto-filled)</label>
          <input className="form-input readonly" value={selectedProject?.sltName || '—'} readOnly />
        </div>
        <div>
          <label className="form-label">Department (Auto-filled)</label>
          <input className="form-input readonly" value={selectedProject?.department || '—'} readOnly />
        </div>
      </div>
      <div className="grid-3" style={{ marginTop: 14 }}>
        <div>
          <label className="form-label">Project Status (Auto)</label>
          <input className="form-input readonly" value={selectedProject?.status || '—'} readOnly />
        </div>
        <div>
          <label className="form-label">Hourly Rate ($) *</label>
          <select className="form-select" value={hourlyRateId}
            onChange={(e) => setHourlyRateId(Number(e.target.value))}>
            <option value={0}>Select rate...</option>
            {rates.map((r) => (
              <option key={r.id} value={r.id}>
                ${r.rateValue}/hr {r.rateLabel ? `(${r.rateLabel})` : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Year</label>
          <input className="form-input" type="number" value={allocationYear}
            onChange={(e) => setAllocationYear(Number(e.target.value))} />
        </div>
      </div>

      {/* Monthly fraction inputs */}
      <div style={{ marginTop: 18 }}>
        <label className="form-label">Monthly Allocation (0.0 — 1.0)</label>
        <div className="grid-6" style={{ marginTop: 6 }}>
          {MONTHS.map((m, i) => (
            <div key={m} style={{ textAlign: 'center' }}>
              <div className="fs-11 text-muted" style={{ marginBottom: 4 }}>{m}</div>
              <input className="form-input mono"
                type="number" min="0" max="1" step="0.05"
                value={fractions[i]}
                onChange={(e) => setMonth(i, e.target.value)} />
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div style={{ marginTop: 14 }}>
        <label className="form-label">Notes (optional)</label>
        <input className="form-input" value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any notes about this allocation..." />
      </div>

      {/* Cost preview */}
      {selectedRate && (
        <div className="cost-preview">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="form-label" style={{ margin: 0 }}>Cost Preview</span>
            <span className="font-mono fw-600" style={{ fontSize: 16, color: 'var(--accent)' }}>
              {formatCurrency(yearlyCost)} / year
            </span>
          </div>
          <div style={{ display: 'flex', gap: 4, justifyContent: 'space-between' }}>
            {MONTHS.map((m, i) => (
              <div key={m} style={{ textAlign: 'center', flex: 1 }}>
                <div className="fs-11" style={{ color: 'var(--text-dark)' }}>{m}</div>
                <div className="font-mono fs-11"
                  style={{ color: monthlyCosts[i] > 0 ? 'var(--accent-light)' : 'var(--border-light)' }}>
                  {monthlyCosts[i] > 0 ? formatCurrencyShort(monthlyCosts[i]) : '—'}
                </div>
              </div>
            ))}
          </div>
          <div className="fs-11" style={{ color: 'var(--text-dark)', marginTop: 8 }}>
            Based on {WORKING_DAYS_PER_MONTH} working days/month × {HOURS_PER_DAY} hrs/day × ${selectedRate.rateValue}/hr × allocation fraction
          </div>
        </div>
      )}

      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary"
          style={{ opacity: isValid ? 1 : 0.4 }}
          onClick={handleSubmit}>
          {initial ? 'Update' : 'Create'} Allocation
        </button>
      </div>
    </Modal>
  );
};

export default AllocationModal;
