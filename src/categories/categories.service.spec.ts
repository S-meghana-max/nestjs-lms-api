import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service.js';

describe('CategoriesService', () => {
  let service: CategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CategoriesService],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('creates a category with a server-generated ID and returns the new category', () => {
    const created = service.createCategory({
      name: 'Testing',
      description: 'Testing tools',
    });

    expect(created).toEqual({
      id: 3,
      name: 'Testing',
      description: 'Testing tools',
    });
    expect(service.getCategories()).toHaveLength(3);
    expect(service.getCategories()[2]).toEqual(created);
  });

  it('gets all categories and finds a category by ID', () => {
    expect(service.getCategories()).toHaveLength(2);
    expect(service.getCategoriesById(1).name).toBe('Frontend Development');
  });

  it('throws NotFoundException for a missing category ID', () => {
    expect(() => service.getCategoriesById(999)).toThrow(NotFoundException);
  });

  it('partially updates a category while preserving its ID and unspecified fields', () => {
    expect(service.updateCategory(1, { name: 'Frontend' })).toEqual({
      id: 1,
      name: 'Frontend',
      description: 'React, Angular and frontend technologies',
    });
  });

  it('rejects empty updates and throws for a missing category update', () => {
    expect(() => service.updateCategory(1, {})).toThrow(BadRequestException);
    expect(() => service.updateCategory(999, { name: 'Missing' })).toThrow(
      NotFoundException,
    );
  });

  it('deletes an unreferenced category and does not alter data for a missing ID', () => {
    expect(service.deleteCategory(2).id).toBe(2);
    expect(service.getCategories().map((category) => category.id)).toEqual([1]);

    expect(() => service.deleteCategory(999)).toThrow(NotFoundException);
    expect(service.getCategories().map((category) => category.id)).toEqual([1]);
  });

  it('rejects deleting a category referenced by a course', () => {
    service.registerCourseReference(10, 1);

    expect(() => service.deleteCategory(1)).toThrow(ConflictException);
    expect(service.getCategoriesById(1).id).toBe(1);
  });
});
