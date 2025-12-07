import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Question, QuestionDocument } from './question.schema';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectModel(Question.name)
    private questionModel: Model<QuestionDocument>,
  ) {}

  create(data: any) {
    return this.questionModel.create(data);
  }

  findAll() {
    return this.questionModel.find();
  }

  findOne(id: string) {
    return this.questionModel.findById(id);
  }

  update(id: string, data: any) {
    return this.questionModel.findByIdAndUpdate(id, data, { new: true });
  }

  delete(id: string) {
    return this.questionModel.findByIdAndDelete(id);
  }
}
