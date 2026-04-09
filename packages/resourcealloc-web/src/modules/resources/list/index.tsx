import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resourceApi, allocApi } from '../../../api';
import type { ResourceDTO, AllocationDTO } from '../../../types';
import { fmt } from '../../../utils';
import PageHeader from '../../../components/PageHeader';

const ResourcesListPage: React.FC = () => {
  const nav = useNavigate();
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [allocs, setAllocs] = useState<AllocationDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => { setLoading(true);
    Promise.all([resourceApi.list(), allocApi.list()])
      .then(([r, a]) => { setResources(r.data); setAllocs(a.data); }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const del = async (id: number) => { if (!confirm('Deactivate?')) return; await resourceApi.remove(id); load(); };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Resources" subtitle={`${resources.length} active`}>
        <button className="btn btn-primary" onClick={() => nav('/resources/new')}>+ New Resource</button>
      </PageHeader>
      <div className="content">
        <div className="table-wrap"><table className="dt">
          <thead><tr><th>Name</th><th>ID</th><th>Role</th><th>Email</th><th>Dept</th><th className="text-center">Projects</th><th className="text-right">Yearly Cost</th><th className="text-center">Actions</th></tr></thead>
          <tbody>
            {resources.length === 0 ? <tr><td colSpan={8} className="empty-state">No resources</td></tr> :
            resources.map(r => {
              const ra = allocs.filter(a => a.resourceId === r.id);
              return (
                <tr key={r.id}>
                  <td className="fw-600">{r.fullName}</td>
                  <td className="font-mono fs-12 text-muted">{r.employeeId || '—'}</td>
                  <td className="text-secondary">{r.roleTitle}</td>
                  <td className="font-mono fs-12 text-muted">{r.email}</td>
                  <td className="text-secondary">{r.department || '—'}</td>
                  <td className="text-center">{ra.length}</td>
                  <td className="text-right font-mono fw-600">{fmt(ra.reduce((s, a) => s + (a.yearlyCost || 0), 0))}</td>
                  <td className="text-center">
                    <button className="act edit" onClick={() => nav(`/resources/${r.id}/edit`)}>✎</button>
                    <button className="act del" onClick={() => r.id && del(r.id)}>✕</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </div>
    </div>
  );
};

export default ResourcesListPage;
