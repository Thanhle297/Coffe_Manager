import { z } from 'zod';
import { idParamSchema } from '../../lib/zodHelpers.js';

const name = z
  .string({ error: 'Vui lòng nhập tên loại' })
  .trim()
  .min(1, 'Vui lòng nhập tên loại')
  .max(50, 'Tên loại tối đa 50 ký tự');

export const createIngredientCategorySchema = z.object({ name });

export const updateIngredientCategorySchema = z.object({ name });

export const ingredientCategoryIdParamSchema = idParamSchema('loại nguyên liệu');

export type CreateIngredientCategoryInput = z.infer<typeof createIngredientCategorySchema>;
export type UpdateIngredientCategoryInput = z.infer<typeof updateIngredientCategorySchema>;
