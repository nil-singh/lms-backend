import { Body, Controller, Post, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt.guard';

@Controller()
export class AuthController {
    constructor(private auth: AuthService) { }

    @Post('register_user')
    async register(
        @Body() body: { email: string; password: string; isAdmin?: boolean }
    ) {
        const user = await this.auth.register(
            body.email,
            body.password,
            body.isAdmin ?? false
        );

        return { message: 'Registered', user };
    }

    @Post('login_user')
    async login(@Body() body: { email: string; password: string }) {
        return this.auth.login(body.email, body.password);
    }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    async getMe(@Req() req) {
        return req.user;
    }
}
