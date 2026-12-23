import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../common/api-error-response.dto.js';
import { ValidateIdPipe } from '../validate-id/validate-id.pipe.js';
import type { CategoryInterface } from './categoryInterface.js';
import { CategoryResponseDto } from './category-response.dto.js';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './create-category.dto.js';
import { UpdateCategoryDto } from './update-category.dto.js';

@Controller('categories')
@ApiTags('Categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a category' })
  @ApiCreatedResponse({ description: 'Category created', type: CategoryResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid category fields', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  createCategory(@Body() body: CreateCategoryDto): Promise<CategoryInterface> {
    return this.categoriesService.createCategory(body);
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiOkResponse({ description: 'Categories returned', type: CategoryResponseDto, isArray: true })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  getCategories(): Promise<CategoryInterface[]> {
    return this.categoriesService.getCategories();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a category by ID' })
  @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive category ID' })
  @ApiOkResponse({ description: 'Category returned', type: CategoryResponseDto })
  @ApiBadRequestResponse({ description: 'Category ID must be a positive integer', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Category does not exist', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  getCategoryById(
    @Param('id', ValidateIdPipe) id: number,
  ): Promise<CategoryInterface> {
    return this.categoriesService.getCategoriesById(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Partially update a category' })
  @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive category ID' })
  @ApiOkResponse({ description: 'Category updated', type: CategoryResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid patch body or category ID', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Category does not exist', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  updateByPatch(
    @Param('id', ValidateIdPipe) id: number,
    @Body() body: UpdateCategoryDto,
  ): Promise<CategoryInterface> {
    return this.categoriesService.updateCategory(id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a category' })
  @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive category ID' })
  @ApiOkResponse({ description: 'Category deleted', type: CategoryResponseDto })
  @ApiBadRequestResponse({ description: 'Category ID must be a positive integer', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Category does not exist', type: ApiErrorResponseDto })
  @ApiConflictResponse({ description: 'Category is assigned to a course', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  deleteCategory(
    @Param('id', ValidateIdPipe) id: number,
  ): Promise<CategoryInterface> {
    return this.categoriesService.deleteCategory(id);
  }
}
