import React from 'react';
import type { ProjectDTO } from '../../types';
import { statusColor } from '../../utils/helpers';

interface Props {
  projects: ProjectDTO[];
  allocationCounts: Map<number, number>;
}

const ProjectTable: React.FC<Props> = ({ projects, allocationCounts }) => {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Project Name</th>
            <th>Code</th>
            <th>SLT</th>
            <th>Department</th>
            <th>Status</th>
            <th>Start</th>
            <th>End</th>
            <th className="text-center">Allocations</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id}>
              <td><span className="text-accent fw-600">{p.projectName}</span></td>
              <td className="font-mono fs-12 text-secondary">{p.projectCode}</td>
              <td>{p.sltName}</td>
              <td className="text-secondary">{p.department}</td>
              <td>
                <span className="status-badge"
                  style={{
                    background: `${statusColor(p.status)}18`,
                    color: statusColor(p.status)
                  }}>
                  {p.status}
                </span>
              </td>
              <td className="font-mono fs-12">{p.startDate || '—'}</td>
              <td className="font-mono fs-12">{p.endDate || '—'}</td>
              <td className="text-center">{allocationCounts.get(p.id!) || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProjectTable;
