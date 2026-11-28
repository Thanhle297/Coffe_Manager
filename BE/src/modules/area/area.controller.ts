import type { Request, Response } from 'express';
import * as service from './area.service.js';

export async function list(_req: Request, res: Response) {
  res.json(await service.listAreas());
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await service.createArea(req.body));
}

export async function update(req: Request, res: Response) {
  res.json(await service.updateArea(Number(req.params.id), req.body));
}

export async function remove(req: Request, res: Response) {
  await service.removeArea(Number(req.params.id));
  res.status(204).end();
}
