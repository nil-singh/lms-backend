import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type QuestionDocument = Question & Document;

export interface QuestionSeedShape {
  text: string;
  options: string[];
  correctIndex: number;
  difficulty: number;
  weight: number;
}

@Schema({ timestamps: true })
export class Question {
  @Prop({ required: true })
  text: string;

  @Prop({ type: [String], required: true })
  options: string[];

  @Prop({ required: true })
  correctIndex: number;

  @Prop({ required: true, min: 1, max: 10 })
  difficulty: number;

  @Prop({ default: 1, min: 1, max: 3 })
  weight: number;
}

export const QuestionSchema = SchemaFactory.createForClass(Question);
