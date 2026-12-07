
import { User_rebo } from '../../common/rebosatories/user_rebo';
import { IUser } from '../../models/User';

export class UserService {
  private userRepo = new User_rebo();

  async createUser(data: Partial<IUser>) {
    if (data.email) {
      const exists = await this.userRepo.findOne({ email: data.email.toLowerCase() });
      if (exists) throw new Error('Email already exists');
    }
    return this.userRepo.create(data);
  }

  async getUser(id: string) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new Error('User not found');
    return user;
  }
}