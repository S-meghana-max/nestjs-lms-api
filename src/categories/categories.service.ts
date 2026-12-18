import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CategoryInterface } from './categoryInterface.js';
import { CreateCategoryDto } from './create-category.dto.js';
import { UpdateCategoryDto } from './update-category.dto.js';

@Injectable()
export class CategoriesService {
  private readonly categories: CategoryInterface[] = [
    {
      id: 1,
      name: 'Frontend Development',
      description: 'React, Angular and frontend technologies',
    },
    {
      id: 2,
      name: 'Backend Development',
      description: 'Node.js, NestJS and backend technologies',
    },
  ];

  private nextCategoryId =
    Math.max(...this.categories.map((category) => category.id), 0) + 1;

  private readonly courseReferences = new Map<number, Set<number>>();

  checkCategoryExists(categoryId: number): boolean {
    return this.categories.some((category) => category.id === categoryId);
  }

  registerCourseReference(courseId: number, categoryId: number): void {
    const courseIds = this.courseReferences.get(categoryId) ?? new Set<number>();
    courseIds.add(courseId);
    this.courseReferences.set(categoryId, courseIds);
  }

  moveCourseReference(
    courseId: number,
    previousCategoryId: number,
    nextCategoryId: number,
  ): void {
    if (previousCategoryId === nextCategoryId) {
      return;
    }

    this.removeCourseReference(courseId, previousCategoryId);
    this.registerCourseReference(courseId, nextCategoryId);
  }

  removeCourseReference(courseId: number, categoryId: number): void {
    const courseIds = this.courseReferences.get(categoryId);
    courseIds?.delete(courseId);
    if (courseIds?.size === 0) {
      this.courseReferences.delete(categoryId);
    }
  }

  getCategories(): CategoryInterface[] {
    return this.categories;
  }

  getCategoriesById(id: number): CategoryInterface {
    const category = this.categories.find((item) => item.id === id);
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  createCategory(body: CreateCategoryDto): CategoryInterface {
    const category: CategoryInterface = {
      ...body,
      id: this.nextCategoryId++,
    };
    this.categories.push(category);
    return category;
  }

  updateCategory(id: number, body: UpdateCategoryDto): CategoryInterface {
    if (!body || Object.keys(body).length === 0) {
      throw new BadRequestException(
        'At least one category field must be provided',
      );
    }

    const categoryIndex = this.categories.findIndex(
      (category) => category.id === id,
    );
    if (categoryIndex === -1) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    const updatedCategory: CategoryInterface = {
      ...this.categories[categoryIndex],
      ...body,
      id,
    };
    this.categories[categoryIndex] = updatedCategory;
    return updatedCategory;
  }

  deleteCategory(id: number): CategoryInterface {
    const categoryIndex = this.categories.findIndex(
      (category) => category.id === id,
    );
    if (categoryIndex === -1) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    if ((this.courseReferences.get(id)?.size ?? 0) > 0) {
      throw new ConflictException(
        `Category with ID ${id} is assigned to one or more courses`,
      );
    }

    return this.categories.splice(categoryIndex, 1)[0];
  }
}
