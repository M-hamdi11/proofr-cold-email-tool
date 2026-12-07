import { Request, Response, NextFunction } from 'express';
import { EmailService } from './emailservice';

export class EmailController {
  private s = new EmailService();

  generate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const email = await this.s.generate(req.body.userId, req.body.founderId);
      res.status(201).json(email);
    } catch (err) { next(err); }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.s.getAll(req.query.userId as string | undefined));
    } catch (err) { next(err); }
  };

  getOne = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.s.getOne(req.params.id as string));
    } catch (err) { next(err); }
  };

  edit = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.s.edit(req.params.id as string, req.body));
    } catch (err) { next(err); }
  };

  setStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.s.setStatus(req.params.id as string, req.body.status));
    } catch (err) { next(err); }
  };

  send = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.s.send(req.params.id as string));
    } catch (err) { next(err); }
  };
}