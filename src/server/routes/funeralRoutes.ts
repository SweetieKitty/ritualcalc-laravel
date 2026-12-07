import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { FuneralController } from '../controllers/FuneralController.ts';
import { FuneralCalculatorService } from '../services/FuneralCalculatorService.ts';
import { FuneralValidator } from '../validators/FuneralValidator.ts';

export function createFuneralRouter(db: DatabaseSync): Router {
  const router = Router();
  const validator = new FuneralValidator();
  const service = new FuneralCalculatorService(db);
  const controller = new FuneralController(validator, service);

  router
    .route('/funeral')
    .get(controller.index)
    .post(controller.store);

  return router;
}
