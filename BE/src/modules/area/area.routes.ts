import { Router } from 'express';
import { Role } from '../../generated/prisma/enums.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './area.controller.js';
import { areaIdParamSchema, createAreaSchema, updateAreaSchema } from './area.schema.js';

export const areaRoutes = Router();
const idParam = validate(areaIdParamSchema, 'params');

areaRoutes.use(authenticate);

areaRoutes.get('/', controller.list);
areaRoutes.post('/', authorize(Role.MANAGER), validate(createAreaSchema), controller.create);
areaRoutes.patch('/:id', authorize(Role.MANAGER), idParam, validate(updateAreaSchema), controller.update);
areaRoutes.delete('/:id', authorize(Role.MANAGER), idParam, controller.remove);
