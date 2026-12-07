import { Request, Response, NextFunction } from 'express';
import { UserService } from './userservice';

export class UserController {
  private userService = new UserService();

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.userService.createUser(req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  };

  getOne = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.userService.getUser(req.params.id as string);
      res.json(user);
    } catch (err) {
      next(err);
    }
  };
}