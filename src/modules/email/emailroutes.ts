import { Router } from 'express';
import { EmailController } from './emailcontroller';

const router = Router();
const c = new EmailController();

router.post('/generate', c.generate);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.patch('/:id', c.edit);
router.patch('/:id/status', c.setStatus);
router.post('/:id/send', c.send);

export default router;