import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Test, TestDocument } from './test.schema';
import { Question, QuestionDocument } from '../questions/question.schema';

@Injectable()
export class TestsService {
    constructor(
        @InjectModel(Test.name) private testModel: Model<TestDocument>,
        @InjectModel(Question.name) private questionModel: Model<QuestionDocument>,
    ) { }

    // ------------------ START TEST ------------------
    async startTest(userId: string) {
        return this.testModel.create({
            userId,
            currentDifficulty: 5,     // Adaptive test begins here
            questionsAttempted: 0,
            correctStreak: 0,
            score: 0,
            testOver: false,
            answers: [],
        });
    }

    // ------------------ GET NEXT QUESTION ------------------
    async getNextQuestion(test: TestDocument) {
        if (!test || test.testOver) return null;

        const usedIds = test.answers.map(a => a.questionId);

        const questions = await this.questionModel.find({
            difficulty: test.currentDifficulty,
            _id: { $nin: usedIds }, // avoid repeated questions
        });

        if (questions.length === 0) return null;

        const randomIndex = Math.floor(Math.random() * questions.length);
        return questions[randomIndex];
    }

    // ------------------ SUBMIT ANSWER + ADAPTIVE LOGIC ------------------
    async submitAnswer(testId: string, questionId: string, selected: number) {
        const test = await this.testModel.findById(testId);
        if (!test || test.testOver) {
            return { nextQuestionAvailable: false, testOver: true, test };
        }

        const question = await this.questionModel.findById(questionId);
        if (!question) {
            return { nextQuestionAvailable: false, testOver: true, test };
        }

        const correct = selected === question.correctIndex;

        // Record answer
        test.answers.push({
            questionId,
            difficulty: question.difficulty,
            selected,
            correct,
        });

        test.questionsAttempted++;

        // ---------- SCORE ----------
        if (correct) {
            test.score += question.weight;
        }

        // ---------- ADAPT DIFFICULTY ----------
        if (correct) {
            test.correctStreak++;
            test.currentDifficulty = Math.min(10, test.currentDifficulty + 1);
        } else {
            test.correctStreak = 0;
            test.currentDifficulty = Math.max(1, test.currentDifficulty - 1);
        }

        // ---------- END CONDITIONS ----------
        if (test.questionsAttempted >= 20) {
            test.testOver = true;
        }

        if (!correct && test.currentDifficulty === 1) {
            // User answered incorrectly at difficulty 1 → end test
            test.testOver = true;
        }

        if (correct && test.currentDifficulty === 10 && test.correctStreak >= 3) {
            // 3 consecutive correct answers at difficulty 10 → end test
            test.testOver = true;
        }

        await test.save();

        return {
            nextQuestionAvailable: !test.testOver,
            testOver: test.testOver,
            test,
        };
    }
    // Get all tests for a specific user
    async getTestsForUser(userId: string) {
        return this.testModel
            .find({ userId })
            .sort({ createdAt: -1 });  // latest first
    }
    async getAllTestResults() {
        return this.testModel
            .find()
            .populate("userId", "email isAdmin")  // returns user data
            .sort({ createdAt: -1 });
    }

    // ------------------ GET TEST SUMMARY ------------------
    async getTest(testId: string) {
        return this.testModel.findById(testId);
    }
}
