import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { Student } from './schemas/student.schema.js';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private readonly studentModel: Model<Student>,
  ) {}

  async create(createStudentDto: CreateStudentDto) {
    const existing = await this.studentModel
      .findOne({ email: createStudentDto.email })
      .exec();
    if (existing) {
      throw new ConflictException('Cet email est déjà utilisé');
    }
    const student = new this.studentModel(createStudentDto);
    return student.save();
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Identifiant invalide');
    }
    const student = await this.studentModel.findById(id).exec();
    if (!student) {
      throw new NotFoundException('Étudiant introuvable');
    }
    return student;
  }
}
