import React from 'react';
import { MONTHS } from '../../types';
import { clamp } from '../../utils';

interface Props {
  values: number[];
  onChange: (index: number, value: number) => void;
  disabled?: boolean;
  /** Current usage per month from other allocations (0–1 each). If provided, shows available capacity and warnings */
  existingUsage?: number[];
}

/** 12-column month fraction input grid (0.0 – 1.0) with inline capacity validation */
const MonthGrid: React.FC<Props> = ({ values, onChange, disabled, existingUsage }) => {
  const hasCapData = existingUsage && existingUsage.length === 12;

  return (
    <div>
      <div className="month-grid">
        {MONTHS.map((m, i) => {
          const val = values[i] ?? 0;
          const used = hasCapData ? existingUsage[i] : 0;
          const available = Math.round((1 - used) * 100) / 100;
          const wouldExceed = hasCapData && (val + used) > 1.001;
          const totalAfter = Math.round((val + used) * 100) / 100;

          return (
            <div key={m} className="month-cell">
              <div className="month-lbl">{m}</div>
              <input
                className={`form-input mono ${wouldExceed ? 'input-error' : ''}`}
                type="number" min="0" max="1" step="0.05"
                value={val} disabled={disabled}
                onChange={e => onChange(i, Math.round(clamp(parseFloat(e.target.value) || 0, 0, 1) * 100) / 100)}
              />
              {hasCapData && (
                <div className={`month-cap ${wouldExceed ? 'month-cap-err' : ''}`}>
                  {wouldExceed
                    ? `${totalAfter} / 1.0`
                    : `avail: ${available}`
                  }
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Inline warning banner for exceeded months */}
      {hasCapData && (() => {
        const exceeded = MONTHS
          .map((m, i) => ({ month: m, total: Math.round((values[i] + existingUsage[i]) * 100) / 100, used: existingUsage[i] }))
          .filter(e => e.total > 1.001);

        if (exceeded.length === 0) return null;

        return (
          <div className="month-warn-banner">
            <div className="month-warn-icon">⚠</div>
            <div>
              <div className="month-warn-title">Allocation exceeds 100% capacity</div>
              <ul className="month-warn-list">
                {exceeded.map(e => (
                  <li key={e.month}>
                    <strong>{e.month}</strong>: total would be <strong>{e.total}</strong> (current usage: {e.used}, max: 1.0)
                  </li>
                ))}
              </ul>
              <div className="month-warn-hint">Reduce the allocation for the highlighted months before saving.</div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default MonthGrid;
