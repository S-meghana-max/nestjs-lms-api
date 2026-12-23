import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateCourseDto } from './create-course.dto.js';
import { UpdateCourseDto } from './update-course.dto.js';
import { CategoriesService } from '../categories/categories.service.js';
import type { Category } from '../categories/categories-entity.js';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './course.entity.js';
import { GetCoursesQueryDto } from './get-courses-query.dto.js';

@Injectable()
export class CoursesService {
  constructor(
    private readonly categoriesService: CategoriesService,

    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  // GET ALL COURSES
  async getCourses(query: GetCoursesQueryDto) {
    // pagination, filtering and sorting
     const {
    page,
    limit,
    categoryId,
    sortBy,
    order,
  } = query;

  // 1. Pagination
  const skip = (page - 1) * limit;
  const [courses, total] = await this.courseRepository.findAndCount({
    where: query.categoryId
      ? { category: { id: query.categoryId } }
      : {},

    order: {
      [query.sortBy]: query.order,
    },

    skip: skip,
    take: query.limit,
  });

    return {
    data: courses,
    meta: {
      page: query.page,
      limit: query.limit,
      total: total,
      totalPages: Math.ceil(total / query.limit),
      },
  };
}

  // GET COURSE BY ID
  async getCoursesById(id: number): Promise<Course> {
    const course = await this.courseRepository.findOneBy({ id });

    if (!course) {
      throw new NotFoundException(
        `Course with ID ${id} not found`,
      );
    }

    return course;
  }

  // CREATE COURSE
  async createCourse(body: CreateCourseDto): Promise<Course> {
    const category = await this.categoriesService.getCategoryEntity(body.categoryId);
    if (!category) {
      throw new BadRequestException('Invalid category ID');
    }

    const course = this.courseRepository.create({ ...body, category });

    const newCourse = await this.courseRepository.save(course);

    return newCourse;
  }

  // PATCH COURSE
  async updateByPatch(
    id: number,
    patchData: UpdateCourseDto,
  ): Promise<Course> {
    if (!patchData || Object.keys(patchData).length === 0) {
      throw new BadRequestException(
        'At least one course field must be provided',
      );
    }

    let categoryToAssign: Category | null = null;
    if (patchData.categoryId !== undefined) {
      categoryToAssign = await this.categoriesService.getCategoryEntity(
        patchData.categoryId,
      );

      if (!categoryToAssign) {
        throw new BadRequestException('Invalid category ID');
      }
    }

    const course = await this.courseRepository.findOneBy({ id });

    if (!course) {
      throw new NotFoundException(
        `Course with ID ${id} not found`,
      );
    }

    Object.assign(course, patchData);
    if (categoryToAssign) {
      course.category = categoryToAssign;
    }

    const updatedCourse = await this.courseRepository.save(course);

    return updatedCourse;
  }

  // DELETE COURSE
  async deleteCourse(id: number): Promise<Course> {
    const course = await this.courseRepository.findOneBy({ id });

    if (!course) {
      throw new NotFoundException(
        `Course with ID ${id} not found`,
      );
    }

    return await this.courseRepository.remove(course);
  }
}
