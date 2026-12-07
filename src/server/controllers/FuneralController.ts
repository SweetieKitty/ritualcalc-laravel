import type { Request, Response } from 'express';
import { CalculateFuneralRequest } from '../requests/CalculateFuneralRequest.ts';
import { FuneralCalculatorService } from '../services/FuneralCalculatorService.ts';
import { FuneralValidator } from '../validators/FuneralValidator.ts';

export class FuneralController {
  private readonly validator: FuneralValidator;
  private readonly service: FuneralCalculatorService;

  constructor(
    validator: FuneralValidator,
    service: FuneralCalculatorService,
  ) {
    this.validator = validator;
    this.service = service;
  }

  public index = (_req: Request, res: Response): void => {
    try {
      const orders = this.service.getRecentOrders(10);
      const stats = this.service.getStats();
      const latestReceipt =
        orders.length > 0 ? this.service.attachBreakdown(orders[0]) : undefined;

      res.json({
        receipt: latestReceipt,
        orders,
        stats,
      });
    } catch (error) {
      console.error('FuneralController.index error:', error);
      res.status(500).json({
        message: 'Не вдалося завантажити журнал замовлень.',
      });
    }
  };

  public store = (req: Request, res: Response): void => {
    try {
      const requestDto = CalculateFuneralRequest.fromHttpBody(req.body);
      const validation = this.validator.validate(requestDto.raw);

      if (!validation.valid) {
        res.status(422).json({
          message: 'Перевірте правильність заповнення форми.',
          errors: validation.errors,
        });
        return;
      }

      const receipt = this.service.createOrder(validation.data);
      const orders = this.service.getRecentOrders(10);
      const stats = this.service.getStats();

      res.status(201).json({
        receipt,
        orders,
        stats,
      });
    } catch (error) {
      console.error('FuneralController.store error:', error);
      res.status(500).json({
        message: 'Сталася помилка під час розрахунку кошторису.',
      });
    }
  };
}
