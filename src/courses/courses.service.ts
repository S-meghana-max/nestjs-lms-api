import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCourseDto } from './create-course.dto.js';
import { UpdateCourseDto } from './update-course.dto.js';
import type { Course } from './course.interface.js';
import { CategoriesService } from '../categories/categories.service.js';

@Injectable()
export class CoursesService {
  constructor(private readonly categoriesService: CategoriesService) {
    for (const course of this.courses) {
      this.categoriesService.registerCourseReference(
        course.id,
        course.categoryId,
      );
    }
  }

  private readonly courses: Course[] = [
    {
      id: 1,
      title: 'React Advanced',
      description: 'Advanced React training',
      duration: 20,
      categoryId: 1,
    },
    {
      id: 2,
      title: 'Next.js',
      description: 'Next.js training',
      duration: 30,
      categoryId: 1,
    },
    {
      id: 3,
      title: 'Angular.js',
      description: 'Angular.js training course',
      duration: 30,
      categoryId: 1,
    },
  ];

  private nextCourseId =
    Math.max(...this.courses.map((course) => course.id), 0) + 1;

  getCourses(): Course[] {
    return this.courses;
  }

  getCoursesById(id: number): Course {
    const course = this.courses.find((candidate) => candidate.id === id);
    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }
    return course;
  }

  createCourse(body: CreateCourseDto): Course {
    if (!this.categoriesService.checkCategoryExists(body.categoryId)) {
      throw new BadRequestException('Invalid category ID');
    }

    const course: Course = { ...body, id: this.nextCourseId++ };
    this.courses.push(course);
    this.categoriesService.registerCourseReference(
      course.id,
      course.categoryId,
    );
    return course;
  }

  updateByPatch(id: number, patchData: UpdateCourseDto): Course {
    if (!patchData || Object.keys(patchData).length === 0) {
      throw new BadRequestException('At least one course field must be provided');
    }

    if (
      patchData.categoryId !== undefined &&
      !this.categoriesService.checkCategoryExists(patchData.categoryId)
    ) {
      throw new BadRequestException('Invalid category ID');
    }

    const courseIndex = this.courses.findIndex((course) => course.id === id);
    if (courseIndex === -1) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    const existingCourse = this.courses[courseIndex];
    const updatedCourse: Course = {
      ...existingCourse,
      ...patchData,
      id,
    };
    this.courses[courseIndex] = updatedCourse;
    this.categoriesService.moveCourseReference(
      id,
      existingCourse.categoryId,
      updatedCourse.categoryId,
    );
    return updatedCourse;
  }

  deleteCourse(id: number): Course {
    const courseIndex = this.courses.findIndex((course) => course.id === id);
    if (courseIndex === -1) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    const [deletedCourse] = this.courses.splice(courseIndex, 1);
    this.categoriesService.removeCourseReference(
      deletedCourse.id,
      deletedCourse.categoryId,
    );
    return deletedCourse;
  }
}
