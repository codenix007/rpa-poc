import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { projectApi, resourceApi, hourlyRateApi, allocationApi } from './api/client';
import type { ProjectDTO, ResourceDTO, HourlyRateDTO, AllocationDTO, CapacityDTO } from './types';
import { formatCurrency } from './utils/helpers';

import AllocationModal from './components/allocation/AllocationModal';
import AllocationTable from './components/allocation/AllocationTable';
import CapacityTable from './components/allocation/CapacityTable';
import ProjectModal from './components/project/ProjectModal';
import ProjectTable from './components/project/ProjectTable';
import ResourceModal from './components/resource/ResourceModal';
import ResourceTable from './components/resource/ResourceTable';
import RateModal from './components/common/RateModal';

type Tab = 'allocations' | 'capacity' | 'projects' | 'resources';

const App: React.FC = () => {
  // ============== STATE ==============
  const [activeTab, setActiveTab] = useState<Tab>('allocations');
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [rates, setRates] = useState<HourlyRateDTO[]>([]);
  const [allocations, setAllocations] = useState<AllocationDTO[]>([]);
  const [capacities, setCapacities] = useState<Map<number, CapacityDTO>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterResource, setFilterResource] = useState<number>(0);
  const [filterProject, setFilterProject] = useState<number>(0);

  // Modals
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [editAlloc, setEditAlloc] = useState<AllocationDTO | null>(null);

  // ============== DATA FETCHING ==============
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, resRes, rateRes, allocRes] = await Promise.all([
        projectApi.getAll(),
        resourceApi.getAll(),
        hourlyRateApi.getAll(),
        allocationApi.getAll(),
      ]);
      setProjects(projRes.data);
      setResources(resRes.data);
      setRates(rateRes.data);
      setAllocations(allocRes.data);

      // Fetch capacity for each resource
      const capMap = new Map<number, CapacityDTO>();
      await Promise.all(
        resRes.data.map(async (r: ResourceDTO) => {
          if (r.id) {
            try {
              const capRes = await allocationApi.getCapacity(r.id, 2026);
              capMap.set(r.id, capRes.data);
            } catch {
              // Resource might have no allocations
            }
          }
        })
      );
      setCapacities(capMap);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error).message || 'Failed to load data';
      setError(msg);
      console.error('❌ Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ============== FILTERED DATA ==============
  const filteredAllocations = useMemo(() => {
    return allocations.filter((a) =>
      (!filterResource || a.resourceId === filterResource) &&
      (!filterProject || a.projectId === filterProject)
    );
  }, [allocations, filterResource, filterProject]);

  // Computed stats
  const totalYearlyCost = useMemo(() =>
    allocations.reduce((sum, a) => sum + (a.yearlyCost || 0), 0), [allocations]);

  const overAllocated = useMemo(() => {
    let count = 0;
    capacities.forEach((cap) => {
      if (cap.monthlyTotals.some((v) => v > 1.001)) count++;
    });
    return count;
  }, [capacities]);

  const projAllocCounts = useMemo(() => {
    const m = new Map<number, number>();
    allocations.forEach((a) => m.set(a.projectId, (m.get(a.projectId) || 0) + 1));
    return m;
  }, [allocations]);

  const resAllocCounts = useMemo(() => {
    const m = new Map<number, number>();
    allocations.forEach((a) => m.set(a.resourceId, (m.get(a.resourceId) || 0) + 1));
    return m;
  }, [allocations]);

  const resYearlyCosts = useMemo(() => {
    const m = new Map<number, number>();
    allocations.forEach((a) => m.set(a.resourceId, (m.get(a.resourceId) || 0) + (a.yearlyCost || 0)));
    return m;
  }, [allocations]);

  // ============== HANDLERS ==============
  const handleCreateAllocation = async (dto: AllocationDTO) => {
    try {
      if (dto.id) {
        await allocationApi.update(dto.id, dto);
      } else {
        await allocationApi.create(dto);
      }
      setShowAllocModal(false);
      setEditAlloc(null);
      fetchAll();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Failed to save allocation';
      alert(msg);
    }
  };

  const handleDeleteAllocation = async (id: number) => {
    if (!confirm('Delete this allocation?')) return;
    try {
      await allocationApi.delete(id);
      fetchAll();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleEditAllocation = (a: AllocationDTO) => {
    setEditAlloc(a);
    setShowAllocModal(true);
  };

  const handleCreateProject = async (dto: ProjectDTO) => {
    try {
      await projectApi.create(dto);
      setShowProjectModal(false);
      fetchAll();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Failed to create project';
      alert(msg);
    }
  };

  const handleCreateResource = async (dto: ResourceDTO) => {
    try {
      await resourceApi.create(dto);
      setShowResourceModal(false);
      fetchAll();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Failed to create resource';
      alert(msg);
    }
  };

  const handleCreateRate = async (dto: HourlyRateDTO) => {
    try {
      await hourlyRateApi.create(dto);
      setShowRateModal(false);
      fetchAll();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Failed to create rate';
      alert(msg);
    }
  };

  // ============== RENDER ==============
  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Header */}
      <div className="page-header">
        <div>
          <div className="title-row">
            <div className="indicator-dot" />
            <h1 className="page-title">Resource Allocation Manager</h1>
          </div>
          <p className="page-subtitle">Manage project assignments, capacity and costs across your team</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => setShowRateModal(true)}>+ Rate</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowResourceModal(true)}>+ Resource</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowProjectModal(true)}>+ Project</button>
          <button className="btn btn-primary" onClick={() => { setEditAlloc(null); setShowAllocModal(true); }}>
            + New Allocation
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {[
          { label: 'Total Allocations', value: String(allocations.length), color: 'var(--accent-light)' },
          { label: 'Active Projects', value: String(projects.filter((p) => p.status === 'ACTIVE').length), color: 'var(--success)' },
          { label: 'Resources', value: String(resources.length), color: '#f59e0b' },
          { label: 'Total Yearly Cost', value: formatCurrency(totalYearlyCost), color: 'var(--accent)' },
          { label: 'Over-allocated', value: String(overAllocated), color: overAllocated > 0 ? 'var(--danger)' : 'var(--success)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ padding: '0 32px' }}>
          <div className="error-banner">
            ⚠ {error}
            <span style={{ marginLeft: 12, cursor: 'pointer', textDecoration: 'underline' }}
              onClick={fetchAll}>Retry</span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        {(['allocations', 'capacity', 'projects', 'resources'] as Tab[]).map((tab) => (
          <button key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="content-area">
        {loading ? (
          <div className="loading">Loading data...</div>
        ) : (
          <>
            {activeTab === 'allocations' && (
              <>
                <div className="filter-row">
                  <select className="form-select" value={filterResource}
                    onChange={(e) => setFilterResource(Number(e.target.value))}>
                    <option value={0}>All Resources</option>
                    {resources.map((r) => <option key={r.id} value={r.id}>{r.fullName}</option>)}
                  </select>
                  <select className="form-select" value={filterProject}
                    onChange={(e) => setFilterProject(Number(e.target.value))}>
                    <option value={0}>All Projects</option>
                    {projects.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
                  </select>
                </div>
                <AllocationTable
                  allocations={filteredAllocations}
                  onEdit={handleEditAllocation}
                  onDelete={handleDeleteAllocation}
                />
              </>
            )}

            {activeTab === 'capacity' && (
              <CapacityTable resources={resources} capacities={capacities} />
            )}

            {activeTab === 'projects' && (
              <ProjectTable projects={projects} allocationCounts={projAllocCounts} />
            )}

            {activeTab === 'resources' && (
              <ResourceTable
                resources={resources}
                allocationCounts={resAllocCounts}
                yearlyCosts={resYearlyCosts}
              />
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <AllocationModal
        isOpen={showAllocModal}
        onClose={() => { setShowAllocModal(false); setEditAlloc(null); }}
        onSave={handleCreateAllocation}
        initial={editAlloc}
        projects={projects}
        resources={resources}
        rates={rates}
      />
      <ProjectModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        onSave={handleCreateProject}
      />
      <ResourceModal
        isOpen={showResourceModal}
        onClose={() => setShowResourceModal(false)}
        onSave={handleCreateResource}
      />
      <RateModal
        isOpen={showRateModal}
        onClose={() => setShowRateModal(false)}
        onSave={handleCreateRate}
        existingRates={rates}
      />
    </div>
  );
};

export default App;
