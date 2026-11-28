import { z } from 'zod';
import { idParamSchema } from '../../lib/zodHelpers.js';

const name = z
  .string({ error: 'Vui lòng nhập tên khu vực' })
  .trim()
  .min(1, 'Vui lòng nhập tên khu vực')
  .max(50, 'Tên khu vực tối đa 50 ký tự');

const sortOrder = z.number({ error: 'Thứ tự không hợp lệ' }).int('Thứ tự không hợp lệ').min(0).max(100_000);

export const createAreaSchema = z.object({ name, sortOrder: sortOrder.optional() });

export const updateAreaSchema = z
  .object({ name: name.optional(), sortOrder: sortOrder.optional() })
  .refine((v) => Object.values(v).some((x) => x !== undefined), { message: 'Không có thay đổi nào để cập nhật' });

export const areaIdParamSchema = idParamSchema('khu vực');

export type CreateAreaInput = z.infer<typeof createAreaSchema>;
export type UpdateAreaInput = z.infer<typeof updateAreaSchema>;
