import { IUser, User } from "../../models/User";
import { BaseRepository } from "./baserebo";

export class User_rebo extends BaseRepository<IUser> {
    constructor() {
        super(User)
    }
    findByEmail(email: string) {
        return this.findOne({ email: email.toLowerCase() });
    }

} 