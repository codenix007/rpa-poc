import React, { useState, useEffect } from 'react';
import { allocApi, resourceApi } from '../../api';
import type { ResourceDTO, CapacityDTO } from '../../types';
import { MONTHS } from '../../types';
import { capClr } from '../../utils';
import PageHeader from '../../components/PageHeader';
import ProgressBar from '../../components/ProgressBar';

const CapacityPage: React.FC = () => {
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [caps, setCaps] = useState<Map<number, CapacityDTO>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = (await resourceApi.list()).data;
      setResources(res);
      const m = new Map<number, CapacityDTO>();
      await Promise.all(res.map(async r => {
        try { if (r.id) m.set(r.id, (await allocApi.capacity(r.id, 2026)).data); } catch {}
      }));
      setCaps(m); setLoading(false);
    })().catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <PageHeader title="Capacity" subtitle="Monthly utilization — must not exceed 100%" />
      <div className="content">
        <div className="table-wrap"><table className="dt">
          <thead><tr><th>Resource</th>{MONTHS.map(m => <th key={m} className="text-center">{m}</th>)}</tr></thead>
          <tbody>
            {resources.map(r => {
              const t = caps.get(r.id!)?.monthlyTotals || Array(12).fill(0);
              return (
                <tr key={r.id}>
                  <td><div className="fw-600">{r.fullName}</div><div className="fs-11 text-muted">{r.roleTitle}</div></td>
                  {t.map((v: number, i: number) => {
                    const c = capClr(v);
                    return (
                      <td key={i} className="text-center" style={{ verticalAlign: 'middle' }}>
                        <div className="font-mono fs-12" style={{ color: c, fontWeight: v > 1 ? 700 : 400, marginBottom: 4 }}>
                          {v > 0 ? `${(v * 100).toFixed(0)}%` : '—'}
                        </div>
                        <ProgressBar percent={v * 100} height={4} color={c} />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </div>
    </div>
  );
};

export default CapacityPage;
