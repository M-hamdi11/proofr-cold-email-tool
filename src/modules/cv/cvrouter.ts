import { Router } from 'express';
import multer from 'multer';
import { CvController } from './cvcontroller';

const router = Router();
const controller = new CvController();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/', upload.single('cv'), controller.upload);

export default router;