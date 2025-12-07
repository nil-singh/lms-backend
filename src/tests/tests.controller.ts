import {
    Controller, Post, Get, Param, Body, UseGuards, Req, NotFoundException
} from '@nestjs/common';
import { TestsService } from './tests.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from 'src/auth/admin.guard';

@Controller('tests')

@UseGuards(JwtAuthGuard)
export class TestsController {
    constructor(private testsService: TestsService) { }

    @Post('start')
    start(@Req() req) {
        return this.testsService.startTest(req.user.userId);
    }

    @Get(':testId/question')
    async getNext(@Param('testId') testId: string) {
        const test = await this.testsService.getTest(testId);

        if (!test) {
            throw new NotFoundException('Test not found');
        }

        return this.testsService.getNextQuestion(test);
    }

    @Post(':testId/questions/:questionId/answer')
    async submit(
        @Param('testId') testId: string,
        @Param('questionId') questionId: string,
        @Body() body: { selected: number }
    ) {
        const test = await this.testsService.getTest(testId);

        if (!test) {
            throw new NotFoundException('Test not found');
        }

        return this.testsService.submitAnswer(testId, questionId, body.selected);
    }

    @Get('user/all')
    getUserTests(@Req() req) {
        return this.testsService.getTestsForUser(req.user.userId);
    }

    @Get("admin/all-results")
    @UseGuards(JwtAuthGuard, AdminGuard)
    async getAllUserTestResults() {
        return this.testsService.getAllTestResults();
    }


}
