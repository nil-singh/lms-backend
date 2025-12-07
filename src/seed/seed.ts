import { connect, model } from 'mongoose';
import { faker } from '@faker-js/faker';
import { QuestionSchema, QuestionSeedShape } from '../questions/question.schema';
import * as dotenv from 'dotenv';

dotenv.config();

async function seedQuestions() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI missing in .env");

    await connect(uri);
    console.log("Connected to MongoDB for seeding");

    const QuestionModel = model<QuestionSeedShape>('Question', QuestionSchema);

    await QuestionModel.deleteMany({});
    console.log("Old questions removed");

    const questions: QuestionSeedShape[] = [];

    for (let i = 0; i < 500; i++) {
      questions.push({
        text: faker.lorem.sentence(),
        options: [
          faker.lorem.word(),
          faker.lorem.word(),
          faker.lorem.word(),
          faker.lorem.word(),
        ],
        correctIndex: Math.floor(Math.random() * 4),
        difficulty: faker.number.int({ min: 1, max: 10 }),
        weight: faker.number.int({ min: 1, max: 3 }),
      });
    }

    await QuestionModel.insertMany(questions);
    console.log("500 Questions inserted successfully!");

    process.exit(0);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedQuestions();
