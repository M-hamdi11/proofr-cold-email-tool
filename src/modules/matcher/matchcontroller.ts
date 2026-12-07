// matchcontroller.ts
import { Request, Response, NextFunction } from 'express';
import { MatchService } from './matchservice';

export class MatchController {
  private service = new MatchService();

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.service.getMatches(req.params.userId as string));
    } catch (err) {
      next(err);
    }
  };
}