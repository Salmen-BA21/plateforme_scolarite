import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CourseDocument = HydratedDocument<Course>;

@Schema()
export class Course {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ required: true, min: 1 })
  credits: number;

  @Prop({ required: true, trim: true })
  teacher: string;

  @Prop({ required: true, trim: true })
  semester: string;
}

export const CourseSchema = SchemaFactory.createForClass(Course);