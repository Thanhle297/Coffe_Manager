import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../middlewares/errorHandler.js';
import type { CreateAreaInput, UpdateAreaInput } from './area.schema.js';

const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === 'P2002';
const NAME_TAKEN = 'Tên khu vực đã tồn tại';

const withCount = { _count: { select: { tables: true } } } as const;
const dto = ({ _count, ...a }: { _count: { tables: number }; id: number; name: string; sortOrder: number }) => ({
  ...a,
  tableCount: _count.tables,
});

export async function listAreas() {
  const areas = await prisma.area.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }], include: withCount });
  return areas.map(dto);
}

export async function createArea(input: CreateAreaInput) {
  try {
    let sortOrder = input.sortOrder;
    if (sortOrder === undefined) {
      const max = await prisma.area.aggregate({ _max: { sortOrder: true } });
      sortOrder = (max._max.sortOrder ?? 0) + 1;
    }
    const a = await prisma.area.create({ data: { name: input.name, sortOrder }, include: withCount });
    return dto(a);
  } catch (e) {
    if (isUniqueViolation(e)) throw new AppError(409, NAME_TAKEN);
    throw e;
  }
}

export async function updateArea(id: number, input: UpdateAreaInput) {
  const exists = await prisma.area.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw new AppError(404, 'Không tìm thấy khu vực');
  try {
    return dto(await prisma.area.update({ where: { id }, data: input, include: withCount }));
  } catch (e) {
    if (isUniqueViolation(e)) throw new AppError(409, NAME_TAKEN);
    throw e;
  }
}

/** Chỉ xóa được khu vực không còn bàn nào (kể cả bàn đã ẩn). */
export async function removeArea(id: number) {
  const area = await prisma.area.findUnique({ where: { id }, include: withCount });
  if (!area) throw new AppError(404, 'Không tìm thấy khu vực');
  if (area._count.tables > 0) throw new AppError(409, 'Khu vực còn bàn, hãy chuyển hoặc xóa bàn trước');
  await prisma.area.delete({ where: { id } });
}
