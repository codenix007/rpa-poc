import React from 'react';
import type { ResourceDTO } from '../../types';
import { formatCurrency } from '../../utils/helpers';

interface Props {
  resources: ResourceDTO[];
  allocationCounts: Map<number, number>;
  yearlyCosts: Map<number, number>;
}

const ResourceTable: React.FC<Props> = ({ resources, allocationCounts, yearlyCosts }) => {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Employee ID</th>
            <th>Role</th>
            <th>Email</th>
            <th>Department</th>
            <th className="text-center">Projects</th>
            <th className="text-right">Yearly Cost</th>
          </tr>
        </thead>
        <tbody>
          {resources.map((r) => (
            <tr key={r.id}>
              <td className="fw-600">{r.fullName}</td>
              <td className="font-mono fs-12 text-muted">{r.employeeId || '—'}</td>
              <td className="text-secondary">{r.roleTitle}</td>
              <td className="font-mono fs-12 text-muted">{r.email}</td>
              <td className="text-secondary">{r.department || '—'}</td>
              <td className="text-center">{allocationCounts.get(r.id!) || 0}</td>
              <td className="text-right font-mono fw-600">
                {formatCurrency(yearlyCosts.get(r.id!) || 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResourceTable;
