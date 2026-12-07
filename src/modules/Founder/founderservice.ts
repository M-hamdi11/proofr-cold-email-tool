import { FounderRepository } from '../../common/rebosatories/founder_rebo';

export class FounderService {
  private founderRepo = new FounderRepository();

  async getAll(domain?: string) {
    return domain ? this.founderRepo.findByDomain(domain) : this.founderRepo.find();
  }

  async getOne(id: string) {
    const founder = await this.founderRepo.findById(id);
    if (!founder) throw new Error('Founder not found');
    return founder;
  }
}