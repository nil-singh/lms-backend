import { Test, TestingModule } from "@nestjs/testing";
import { getModelToken } from "@nestjs/mongoose";
import { TestsService } from "../src/tests/tests.service";


describe("TestsService Adaptive Logic", () => {
    let service: TestsService;

    // Mock "document" that mimics a Mongoose document instance
    const makeMockTestDoc = () => ({
        _id: "test1",
        currentDifficulty: 5,
        questionsAttempted: 0,
        correctStreak: 0,
        testOver: false,
        score: 0,
        answers: [] as any[],
        save: jest.fn().mockResolvedValue(undefined),
    });

    const mockQuestion = {
        _id: "q1",
        difficulty: 5,
        weight: 1,
        correctIndex: 2,
    };

    // Mocks for models
    const mockTestModel = {
        create: jest.fn(),
        findById: jest.fn(),
    };

    const mockQuestionModel = {
        findById: jest.fn(),
        find: jest.fn(),
    };

    beforeEach(async () => {
        // reset mocks before each test
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TestsService,
                { provide: getModelToken("Test"), useValue: mockTestModel },
                { provide: getModelToken("Question"), useValue: mockQuestionModel },
            ],
        }).compile();

        service = module.get<TestsService>(TestsService);
    });

    it("should be defined", () => {
        expect(service).toBeDefined();
    });

    it("increases difficulty, increments score and streak on correct answer", async () => {
        const testDoc = makeMockTestDoc();
        mockTestModel.findById.mockResolvedValue(testDoc);
        mockQuestionModel.findById.mockResolvedValue(mockQuestion);

        // call submitAnswer with selected index equal to correctIndex
        const result = await service.submitAnswer("test1", "q1", 2);

        // assertions about test state
        expect(testDoc.questionsAttempted).toBe(1);
        expect(testDoc.score).toBe(1); // weight 1
        expect(testDoc.currentDifficulty).toBe(6); // increased by 1
        expect(testDoc.correctStreak).toBe(1);
        expect(testDoc.testOver).toBe(false);
        expect(testDoc.save).toHaveBeenCalled();
        expect(result).toBeDefined();
    });

    it("decreases difficulty and resets streak on incorrect answer", async () => {
        const testDoc = makeMockTestDoc();
        testDoc.currentDifficulty = 5;
        testDoc.correctStreak = 2;
        mockTestModel.findById.mockResolvedValue(testDoc);
        mockQuestionModel.findById.mockResolvedValue(mockQuestion);

        const result = await service.submitAnswer("test1", "q1", 0); // incorrect

        expect(testDoc.questionsAttempted).toBe(1);
        expect(testDoc.score).toBe(0);
        expect(testDoc.currentDifficulty).toBe(4);
        expect(testDoc.correctStreak).toBe(0);
        expect(testDoc.testOver).toBe(false);
        expect(testDoc.save).toHaveBeenCalled();
        expect(result).toBeDefined();
    });

    it("ends test when questionsAttempted reaches 20", async () => {
        const testDoc = makeMockTestDoc();
        testDoc.questionsAttempted = 19;
        mockTestModel.findById.mockResolvedValue(testDoc);
        mockQuestionModel.findById.mockResolvedValue(mockQuestion);

        await service.submitAnswer("test1", "q1", 2); // correct

        expect(testDoc.questionsAttempted).toBe(20);
        expect(testDoc.testOver).toBe(true);
    });

    it("ends test when incorrect at difficulty 1", async () => {
        const testDoc = makeMockTestDoc();
        testDoc.currentDifficulty = 1;
        mockTestModel.findById.mockResolvedValue(testDoc);
        mockQuestionModel.findById.mockResolvedValue(mockQuestion);

        await service.submitAnswer("test1", "q1", 0); // incorrect

        expect(testDoc.testOver).toBe(true);
    });

    it("ends test when correct streak reaches 3 at difficulty 10", async () => {
        const testDoc = makeMockTestDoc();
        testDoc.currentDifficulty = 10;
        testDoc.correctStreak = 2;
        mockTestModel.findById.mockResolvedValue(testDoc);
        mockQuestionModel.findById.mockResolvedValue(mockQuestion);

        await service.submitAnswer("test1", "q1", 2); // correct

        expect(testDoc.correctStreak).toBe(3);
        expect(testDoc.testOver).toBe(true);
    });


    it("should not update anything if test is already over", async () => {
        const testDoc = makeMockTestDoc();
        testDoc.testOver = true;
        testDoc.currentDifficulty = 7;
        testDoc.score = 10;
        testDoc.correctStreak = 5;
        testDoc.questionsAttempted = 10;

        mockTestModel.findById.mockResolvedValue(testDoc);
        mockQuestionModel.findById.mockResolvedValue(mockQuestion);

        const result = await service.submitAnswer("test1", "q1", 2);

        // Ensure values did NOT change
        expect(testDoc.currentDifficulty).toBe(7);
        expect(testDoc.score).toBe(10);
        expect(testDoc.correctStreak).toBe(5);
        expect(testDoc.questionsAttempted).toBe(10);

        // No save call expected
        expect(testDoc.save).not.toHaveBeenCalled();

        // Backend returns an object with test + flags
        expect(result.test).toBe(testDoc);
        expect(result.testOver).toBe(true);
        expect(result.nextQuestionAvailable).toBe(false);
    });


});
