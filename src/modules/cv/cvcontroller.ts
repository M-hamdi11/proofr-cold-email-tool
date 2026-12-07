import { Request, Response, NextFunction } from 'express';
import { CvService } from './cvservice';

export class CvController {
  private service = new CvService();

  upload = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) throw new Error('Attach a PDF in the "cv" field');
      res.status(201).json(await this.service.importCv(req.file.buffer));
    } catch (err) {
      next(err);
    }
  };
}