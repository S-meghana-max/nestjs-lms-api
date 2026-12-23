import { Module } from '@nestjs/common';
import { CoursesController } from './courses.controller.js';
import { CoursesService } from './courses.service.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './course.entity.js';

@Module({
  imports: [CategoriesModule,TypeOrmModule.forFeature([Course])],
  controllers: [CoursesController],
  providers: [CoursesService]
})
export class CoursesModule {}
