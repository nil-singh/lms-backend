import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TestSessionDocument = TestSession & Document;

@Schema({ timestamps: true })
export class TestSession {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  user: Types.ObjectId;

  @Prop()
  testId: string; // unique test identifier or URL

  // { question: ObjectId, chosenIndex: number, correct: boolean, difficulty:number, weight:number }
  @Prop({ type: Array })
  attempts: any[];

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: 0 })
  currentDifficulty: number;

  @Prop({ default: false })
  finished: boolean;

  @Prop({ default: 0 })
  consecutiveCorrectAt10: number;

  @Prop({ default: 0 })
  attemptedCount: number;
}

export const TestSessionSchema = SchemaFactory.createForClass(TestSession);
