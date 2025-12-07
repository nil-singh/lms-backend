import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserDocument } from './user.schema';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel('User') private userModel: Model<UserDocument>,
    ) { }

    async findByEmail(email: string) {
        return this.userModel.findOne({ email });
    }

    async create(email: string, password: string, isAdmin: boolean) {
        const user = new this.userModel({ email, password, isAdmin });
        return user.save();
    }
}
