import { Router } from 'express';
import { FounderController } from './foundercontroller';

const router = Router();
const controller = new FounderController();

router.get('/', controller.getAll);
router.get('/:id', controller.getOne);

export default router;