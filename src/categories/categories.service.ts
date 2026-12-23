
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import type { CategoryInterface } from './categoryInterface.js';
import { CreateCategoryDto } from './create-category.dto.js';
import { UpdateCategoryDto } from './update-category.dto.js';
import { Category } from './categories-entity.js';

import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Course } from '../courses/course.entity.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,

    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  // CHECK CATEGORY EXISTS
  async checkCategoryExists(categoryId: number): Promise<boolean> {
    const category = await this.categoryRepository.findOneBy({
      id: categoryId,
    });

    return !!category;
  }

  async getCategoryEntity(categoryId: number): Promise<Category | null> {
    return this.categoryRepository.findOneBy({ id: categoryId });
  }

  // GET ALL CATEGORIES
  async getCategories(): Promise<CategoryInterface[]> {
    return this.categoryRepository.find();
  }

  // GET CATEGORY BY ID
  async getCategoriesById(id: number): Promise<CategoryInterface> {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new NotFoundException(
        `Category with ID ${id} not found`,
      );
    }

    return category;
  }

  // CREATE CATEGORY
  async createCategory(
    body: CreateCategoryDto,
  ): Promise<CategoryInterface> {
    const newCategory = this.categoryRepository.create(body);

    return await this.categoryRepository.save(newCategory);
  }

  // UPDATE CATEGORY
  async updateCategory(
    id: number,
    body: UpdateCategoryDto,
  ): Promise<CategoryInterface> {
    if (!body || Object.keys(body).length === 0) {
      throw new BadRequestException(
        'At least one category field must be provided',
      );
    }

    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new NotFoundException(
        `Category with ID ${id} not found`,
      );
    }

    Object.assign(category, body);

    return await this.categoryRepository.save(category);
  }

  // DELETE CATEGORY
  async deleteCategory(id: number): Promise<CategoryInterface> {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new NotFoundException(
        `Category with ID ${id} not found`,
      );
    }

    const courseCount = await this.courseRepository.count({
      where: { category: { id } },
    });

    if (courseCount > 0) {
      throw new ConflictException(
        `Category with ID ${id} is assigned to one or more courses`,
      );
    }

    return await this.categoryRepository.remove(category);
  }
}
