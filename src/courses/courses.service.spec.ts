import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CoursesService } from './courses.service.js';
import { UpdateCourseDto } from './update-course.dto.js';
import { CategoriesService } from '../categories/categories.service.js';

describe('CoursesService', () => {
  let service: CoursesService;
  let categoriesService: CategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CoursesService, CategoriesService],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
    categoriesService = module.get<CategoriesService>(CategoriesService);
  });

  it('creates one typed course with a server-generated incremental ID', () => {
    const course = service.createCourse({
      title: 'NestJS',
      description: 'NestJS fundamentals',
      duration: 12,
      categoryId: 2,
    });

    expect(course).toEqual({
      id: 4,
      title: 'NestJS',
      description: 'NestJS fundamentals',
      duration: 12,
      categoryId: 2,
    });
    expect(service.getCourses()).toHaveLength(4);
    expect(service.getCourses()[3]).toEqual(course);
    expect(service.createCourse({
      title: 'Advanced NestJS',
      description: 'More NestJS',
      duration: 8,
      categoryId: 2,
    }).id).toBe(5);
  });

  it('gets a course by ID and throws NotFoundException when it is missing', () => {
    expect(service.getCoursesById(1).title).toBe('React Advanced');
    expect(() => service.getCoursesById(999)).toThrow(NotFoundException);
  });

  it('rejects a course with an invalid category without consuming an ID or changing courses', () => {
    expect(() =>
      service.createCourse({
        title: 'Invalid category',
        description: 'This must not be created',
        duration: 5,
        categoryId: 999,
      }),
    ).toThrow(BadRequestException);
    expect(service.getCourses()).toHaveLength(3);

    expect(
      service.createCourse({
        title: 'Valid category',
        description: 'This is valid',
        duration: 5,
        categoryId: 2,
      }).id,
    ).toBe(4);
  });

  it('updates only supplied fields and rejects empty or missing-course updates', () => {
    const updated = service.updateByPatch(1, { title: 'Updated title' });

    expect(updated).toEqual({
      id: 1,
      title: 'Updated title',
      description: 'Advanced React training',
      duration: 20,
      categoryId: 1,
    });
    expect(() => service.updateByPatch(1, {})).toThrow(BadRequestException);
    expect(() =>
      service.updateByPatch(1, undefined as unknown as UpdateCourseDto),
    ).toThrow(BadRequestException);
    expect(() => service.updateByPatch(999, { title: 'Missing' })).toThrow(
      NotFoundException,
    );
  });

  it('validates a changed category before updating and maintains references', () => {
    const original = service.getCoursesById(1);

    expect(() => service.updateByPatch(1, { categoryId: 999 })).toThrow(
      BadRequestException,
    );
    expect(service.getCoursesById(1)).toEqual(original);

    const updated = service.updateByPatch(1, { categoryId: 2 });
    expect(updated).toEqual({ ...original, categoryId: 2 });
    expect(() => categoriesService.deleteCategory(2)).toThrow(
      ConflictException,
    );
  });

  it('deletes an existing course and preserves all courses for a missing ID', () => {
    expect(service.deleteCourse(2).id).toBe(2);
    expect(service.getCourses().map((course) => course.id)).toEqual([1, 3]);

    expect(() => service.deleteCourse(999)).toThrow(NotFoundException);
    expect(service.getCourses().map((course) => course.id)).toEqual([1, 3]);
  });
});
