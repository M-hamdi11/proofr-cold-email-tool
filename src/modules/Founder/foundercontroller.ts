import { Request, Response, NextFunction } from 'express';
import { FounderService } from './founderservice';

export class FounderController {
  private founderService = new FounderService();

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const domain = req.query.domain as string | undefined;
      res.json(await this.founderService.getAll(domain));
    } catch (err) {
      next(err);
    }
  };

  getOne = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.founderService.getOne(req.params.id as string));
    } catch (err) {
      next(err);
    }
  };
}