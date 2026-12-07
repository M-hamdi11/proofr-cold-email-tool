import { BaseRepository } from './baserebo';
import { Founder, IFounder } from '../../models/Founder';

export class FounderRepository extends BaseRepository<IFounder> {
  constructor() {
    super(Founder);
  }

  findByDomain(domain: string) {
    return this.find({ domain: domain.toLowerCase() });
  }
}