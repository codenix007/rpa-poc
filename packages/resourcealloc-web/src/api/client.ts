import axios from 'axios';
import type {
  ProjectDTO,
  ResourceDTO,
  HourlyRateDTO,
  AllocationDTO,
  CapacityDTO,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Request logging
api.interceptors.request.use((config) => {
  console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, config.data || '');
  return config;
});

// Response logging
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`❌ API Error:`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ======================== PROJECTS ========================
export const projectApi = {
  getAll: () => api.get<ProjectDTO[]>('/projects'),
  getById: (id: number) => api.get<ProjectDTO>(`/projects/${id}`),
  create: (data: ProjectDTO) => api.post<ProjectDTO>('/projects', data),
  update: (id: number, data: ProjectDTO) => api.put<ProjectDTO>(`/projects/${id}`, data),
  delete: (id: number) => api.delete(`/projects/${id}`),
};

// ======================== RESOURCES ========================
export const resourceApi = {
  getAll: () => api.get<ResourceDTO[]>('/resources'),
  getById: (id: number) => api.get<ResourceDTO>(`/resources/${id}`),
  create: (data: ResourceDTO) => api.post<ResourceDTO>('/resources', data),
  update: (id: number, data: ResourceDTO) => api.put<ResourceDTO>(`/resources/${id}`, data),
  delete: (id: number) => api.delete(`/resources/${id}`),
};

// ======================== HOURLY RATES ========================
export const hourlyRateApi = {
  getAll: () => api.get<HourlyRateDTO[]>('/hourly-rates'),
  create: (data: HourlyRateDTO) => api.post<HourlyRateDTO>('/hourly-rates', data),
  delete: (id: number) => api.delete(`/hourly-rates/${id}`),
};

// ======================== ALLOCATIONS ========================
export const allocationApi = {
  getAll: (params?: { resourceId?: number; projectId?: number }) =>
    api.get<AllocationDTO[]>('/allocations', { params }),
  getById: (id: number) => api.get<AllocationDTO>(`/allocations/${id}`),
  create: (data: AllocationDTO) => api.post<AllocationDTO>('/allocations', data),
  update: (id: number, data: AllocationDTO) => api.put<AllocationDTO>(`/allocations/${id}`, data),
  delete: (id: number) => api.delete(`/allocations/${id}`),
  getCapacity: (resourceId: number, year: number = 2026) =>
    api.get<CapacityDTO>(`/allocations/capacity/${resourceId}`, { params: { year } }),
};

export default api;
