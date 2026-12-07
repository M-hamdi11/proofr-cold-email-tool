import { User_rebo } from '../../common/rebosatories/user_rebo';
import { FounderRepository } from '../../common/rebosatories/founder_rebo';
import { rankFounders } from '../../common/matcher/matcher';

export class MatchService {
  private userRepo = new User_rebo();
  private founderRepo = new FounderRepository();

  async getMatches(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');
    const founders = await this.founderRepo.find();
    return rankFounders(user as any, founders.map((f) => f.toObject()));
  }
}