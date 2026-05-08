import React from 'react';
import type { AllocationDTO } from '../../types';
import { MONTHS } from '../../types';
import { formatCurrency, capacityColor } from '../../utils/helpers';

interface Props {
  allocations: AllocationDTO[];
  onEdit: (allocation: AllocationDTO) => void;
  onDelete: (id: number) => void;
}

const AllocationTable: React.FC<Props> = ({ allocations, onEdit, onDelete }) => {
  if (allocations.length === 0) {
    return <div className="empty-state">No allocations yet. Click "+ New Allocation" to get started.</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Resource</th>
            <th>Project</th>
            <th>SLT</th>
            <th>Rate</th>
            {MONTHS.map((m) => <th key={m} className="text-center" style={{ minWidth: 48 }}>{m}</th>)}
            <th className="text-right">Monthly Avg</th>
            <th className="text-right">Yearly Cost</th>
            <th className="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {allocations.map((a) => {
            const activeMonths = (a.monthlyFractions || []).filter((v) => v > 0).length || 1;
            const monthlyAvg = (a.yearlyCost || 0) / activeMonths;
            return (
              <tr key={a.id}>
                <td>
                  <div className="fw-600">{a.resourceName || '—'}</div>
                  <div className="fs-11 text-muted">{a.resourceRole || ''}</div>
                </td>
                <td><span className="text-accent">{a.projectName || '—'}</span></td>
                <td className="text-secondary">{a.sltName || '—'}</td>
                <td><span className="font-mono text-success">${a.hourlyRateValue}</span></td>
                {(a.monthlyFractions || []).map((v, i) => (
                  <td key={i} className="text-center font-mono fs-12"
                    style={{ color: v === 0 ? 'var(--border-light)' : capacityColor(v) }}>
                    {v > 0 ? v.toFixed(2) : '—'}
                  </td>
                ))}
                <td className="text-right font-mono text-secondary">
                  {formatCurrency(monthlyAvg)}
                </td>
                <td className="text-right font-mono fw-600">
                  {formatCurrency(a.yearlyCost || 0)}
                </td>
                <td className="text-center">
                  <button className="action-btn edit" onClick={() => onEdit(a)} title="Edit">✎</button>
                  <button className="action-btn delete" onClick={() => a.id && onDelete(a.id)} title="Delete">✕</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AllocationTable;
