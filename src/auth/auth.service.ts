import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.services';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwt: JwtService,
    ) { }

    async register(email: string, password: string, isAdmin: boolean = false) {
        const existing = await this.usersService.findByEmail(email);
        if (existing) {
            throw new UnauthorizedException('Email already exists');
        }

        const hashed = await bcrypt.hash(password, 10);
        const user = await this.usersService.create(email, hashed, isAdmin);
        return user;
    }

    async login(email: string, password: string) {
        const user = await this.usersService.findByEmail(email);
        if (!user) throw new UnauthorizedException('Invalid credentials');

        const match = await bcrypt.compare(password, user.password);
        if (!match) throw new UnauthorizedException('Invalid credentials');

        const token = this.jwt.sign({
            sub: user._id,
            email: user.email,
            isAdmin: user.isAdmin,
        });

        return {
            token,
            email: user.email,
            isAdmin: user.isAdmin,
        };
    }
}
