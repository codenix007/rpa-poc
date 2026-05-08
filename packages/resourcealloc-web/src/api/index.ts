import axios from 'axios';
import type { ProjectDTO, ResourceDTO, HourlyRateDTO, AllocationDTO, CapacityDTO } from '../types';

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '/api', headers:{'Content-Type':'application/json'} });

export const projectApi = {
  list:   ()=> api.get<ProjectDTO[]>('/projects'),
  get:    (id:number)=> api.get<ProjectDTO>(`/projects/${id}`),
  create: (d:ProjectDTO)=> api.post<ProjectDTO>('/projects',d),
  update: (id:number,d:ProjectDTO)=> api.put<ProjectDTO>(`/projects/${id}`,d),
  remove: (id:number)=> api.delete(`/projects/${id}`),
};

export const resourceApi = {
  list:   ()=> api.get<ResourceDTO[]>('/resources'),
  get:    (id:number)=> api.get<ResourceDTO>(`/resources/${id}`),
  create: (d:ResourceDTO)=> api.post<ResourceDTO>('/resources',d),
  update: (id:number,d:ResourceDTO)=> api.put<ResourceDTO>(`/resources/${id}`,d),
  remove: (id:number)=> api.delete(`/resources/${id}`),
};

export const rateApi = {
  list:   ()=> api.get<HourlyRateDTO[]>('/hourly-rates'),
  create: (d:HourlyRateDTO)=> api.post<HourlyRateDTO>('/hourly-rates',d),
  remove: (id:number)=> api.delete(`/hourly-rates/${id}`),
};

export const allocApi = {
  list:     (p?:{resourceId?:number;projectId?:number})=> api.get<AllocationDTO[]>('/allocations',{params:p}),
  get:      (id:number)=> api.get<AllocationDTO>(`/allocations/${id}`),
  create:   (d:AllocationDTO)=> api.post<AllocationDTO>('/allocations',d),
  update:   (id:number,d:AllocationDTO)=> api.put<AllocationDTO>(`/allocations/${id}`,d),
  remove:   (id:number)=> api.delete(`/allocations/${id}`),
  capacity: (rid:number,yr=2026)=> api.get<CapacityDTO>(`/allocations/capacity/${rid}`,{params:{year:yr}}),
};

export const errMsg = (e:unknown):string =>
  (e as {response?:{data?:{message?:string}}})?.response?.data?.message||(e as Error).message||'An error occurred';
