// matchrouter.ts
import { Router } from 'express';
import { MatchController } from './matchcontroller';

const router = Router();
const controller = new MatchController();

router.get('/:userId', controller.get);

export default router;