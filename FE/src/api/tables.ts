import { api } from './client';

export type TableStatus = 'AVAILABLE' | 'SELECTING' | 'OCCUPIED';

export const tableStatusLabel: Record<TableStatus, string> = {
  AVAILABLE: 'Trống',
  SELECTING: 'Đang chọn món',
  OCCUPIED: 'Có khách',
};

export interface DiningTable {
  id: number;
  name: string;
  areaId: number | null;
  area: { id: number; name: string } | null;
  seats: number | null;
  status: TableStatus;
  sortOrder: number;
  isActive: boolean;
  currentOrder: {
    id: number;
    code: string;
    createdAt: string;
    customerName: string | null;
    itemCount: number;
    subtotal: number;
  } | null;
}

export interface TableInput {
  name: string;
  areaId?: number | null;
  seats?: number | null;
  sortOrder?: number;
}

export const UNASSIGNED_AREA = 'Chưa phân khu';

/** Gom bàn theo khu vực, giữ thứ tự bàn server trả về (khu vực theo thứ tự, "chưa phân khu" ở cuối). */
export const groupByArea = (tables: DiningTable[]) => {
  const groups: { key: number | null; name: string; tables: DiningTable[] }[] = [];
  for (const t of tables) {
    let g = groups.find((x) => x.key === t.areaId);
    if (!g) groups.push((g = { key: t.areaId, name: t.area?.name ?? UNASSIGNED_AREA, tables: [] }));
    g.tables.push(t);
  }
  return groups;
};

export const listTables = (includeInactive = false) =>
  api
    .get<DiningTable[]>('/tables', { params: includeInactive ? { includeInactive: true } : {} })
    .then((r) => r.data);

export const createTable = (input: TableInput) => api.post<DiningTable>('/tables', input).then((r) => r.data);

export const updateTable = (id: number, input: Partial<TableInput> & { isActive?: boolean }) =>
  api.patch<DiningTable>(`/tables/${id}`, input).then((r) => r.data);

export const deleteTable = (id: number) => api.delete(`/tables/${id}`).then(() => undefined);

export const setTableStatus = (id: number, status: 'AVAILABLE' | 'OCCUPIED') =>
  api.patch<DiningTable>(`/tables/${id}/status`, { status }).then((r) => r.data);
