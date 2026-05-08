import React from 'react';
import type { ResourceDTO, CapacityDTO } from '../../types';
import { MONTHS } from '../../types';
import { capacityColor } from '../../utils/helpers';

interface Props {
  resources: ResourceDTO[];
  capacities: Map<number, CapacityDTO>;
}

const CapacityTable: React.FC<Props> = ({ resources, capacities }) => {
  return (
    <div>
      <p className="text-muted fs-12" style={{ marginBottom: 16 }}>
        Monthly allocation totals per resource (must not exceed 100%)
      </p>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Resource</th>
              {MONTHS.map((m) => <th key={m} className="text-center">{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {resources.map((r) => {
              const cap = capacities.get(r.id!);
              const totals = cap?.monthlyTotals || Array(12).fill(0);
              return (
                <tr key={r.id}>
                  <td>
                    <div className="fw-600">{r.fullName}</div>
                    <div className="fs-11 text-muted">{r.roleTitle}</div>
                  </td>
                  {totals.map((v: number, i: number) => {
                    const pct = Math.min(v, 1) * 100;
                    const color = capacityColor(v);
                    const isOver = v > 1.001;
                    return (
                      <td key={i} className="text-center" style={{ verticalAlign: 'middle' }}>
                        <div className="font-mono fs-12"
                          style={{ color, fontWeight: isOver ? 700 : 400, marginBottom: 4 }}>
                          {v > 0 ? `${(v * 100).toFixed(0)}%` : '—'}
                        </div>
                        <div className="capacity-bar">
                          <div className="capacity-fill"
                            style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CapacityTable;
