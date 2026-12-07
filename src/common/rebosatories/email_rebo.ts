import { BaseRepository } from './baserebo';
import { Email, IEmail } from '../../models/email';

export class EmailRepository extends BaseRepository<IEmail> {
  constructor() {
    super(Email as any);
  }
}