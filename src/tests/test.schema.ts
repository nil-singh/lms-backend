import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TestDocument = Test & Document;

@Schema({ timestamps: true })
export class Test {

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: string;

  @Prop({ default: 5 }) // starting difficulty
  currentDifficulty: number;

  @Prop({ default: 0 })
  questionsAttempted: number;

  @Prop({ default: 0 })
  correctStreak: number;

  @Prop({ default: false })
  testOver: boolean;

  @Prop({ default: 0 })
  score: number;

  @Prop({ type: Array, default: [] })
  answers: {
    questionId: string;
    difficulty: number;
    selected: number;
    correct: boolean;
  }[];
}

export const TestSchema = SchemaFactory.createForClass(Test);
