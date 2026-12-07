import { Router } from 'express';
import { UserController } from './usercontroller';

const router = Router();
const controller = new UserController();

router.post('/', controller.create);
router.get('/:id', controller.getOne);

export default router;