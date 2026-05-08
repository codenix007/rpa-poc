import React from 'react';
import { MONTHS, WORKING_DAYS, HOURS_DAY } from '../../types';
import { fmt, fmtShort, monthlyCost } from '../../utils';

interface Props { fractions: number[]; hourlyRate: number; }

/** Shows monthly cost breakdown and yearly total */
const CostPreview: React.FC<Props> = ({ fractions, hourlyRate }) => {
  const costs = fractions.map(f => monthlyCost(f, hourlyRate));
  const total = costs.reduce((s, v) => s + v, 0);

  return (
    <div className="cost-box">
      <div className="cost-box-head">
        <span className="ff-label" style={{ margin: 0 }}>Cost preview</span>
        <span className="font-mono fw-600" style={{ fontSize: 20, color: 'var(--accent)' }}>{fmt(total)} / year</span>
      </div>
      <div className="cost-row">
        {MONTHS.map((m, i) => (
          <div key={m} className="cost-cell">
            <div className="fs-11 text-muted">{m}</div>
            <div className="font-mono fs-12" style={{ color: costs[i] > 0 ? 'var(--accent-light)' : 'var(--border-light)' }}>
              {costs[i] > 0 ? fmtShort(costs[i]) : '—'}
            </div>
          </div>
        ))}
      </div>
      <div className="fs-11 text-muted" style={{ marginTop: 8 }}>
        {WORKING_DAYS} days × {HOURS_DAY} hrs × ${hourlyRate}/hr × fraction
      </div>
    </div>
  );
};

export default CostPreview;
