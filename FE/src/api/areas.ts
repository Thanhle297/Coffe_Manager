import { api } from './client';

export interface Area {
  id: number;
  name: string;
  sortOrder: number;
  tableCount: number;
}

export const listAreas = () => api.get<Area[]>('/areas').then((r) => r.data);

export const createArea = (input: { name: string; sortOrder?: number }) => api.post<Area>('/areas', input).then((r) => r.data);

export const updateArea = (id: number, input: { name?: string; sortOrder?: number }) =>
  api.patch<Area>(`/areas/${id}`, input).then((r) => r.data);

export const deleteArea = (id: number) => api.delete(`/areas/${id}`).then(() => undefined);
